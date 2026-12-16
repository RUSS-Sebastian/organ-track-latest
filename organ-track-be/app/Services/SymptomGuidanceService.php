<?php

namespace App\Services;

use App\Models\SymptomCheck;
use App\Models\User;
use App\Prompts\SymptomGuidancePrompt;
use Carbon\Carbon;

/**
 * Generates and caches non-blocking AI guidance for Symptom Check v2 in the user's
 * active language (`en` or `mm`), and supports lazy translation on language switch.
 *
 * Enforces strict bilingual safety filters:
 * - Zero comfort_tips on `emergency_now`
 * - Zero water/fluid drinking advice in EN or MM
 * - Zero unprescribed medicine / NSAID / steroid / antibiotic / ဆေးစပ် advice in EN or MM
 */
class SymptomGuidanceService
{
    public const TIMEOUT = 90;

    public function __construct(
        private OpenRouterClient $ai,
        private HealthProfileSummary $profileSummary,
        private SymptomCheckCatalog $catalog,
    ) {}

    /** @return array<string, mixed>|null */
    public function generate(SymptomCheck $check, User $user, ?string $lang = null): ?array
    {
        $lang = $this->normalizeLang($lang ?? ($user->language_preference === 'Bur' ? 'mm' : 'en'));
        $existing = is_array($check->ai_guidance) ? $check->ai_guidance : [];

        if (isset($existing[$lang]) && $this->isValidGuidance($existing[$lang])) {
            $sanitized = $this->sanitize($existing[$lang], (string) $check->urgency_level);
            if ($check->ai_status !== SymptomCheck::AI_READY) {
                $check->update(['ai_status' => SymptomCheck::AI_READY]);
            }

            return $sanitized;
        }

        // Read consented HealthProfile live at request time (never persisted in jobs/snapshots).
        $about = null;
        try {
            $about = $this->profileSummary->build($user, Carbon::now());
        } catch (\Throwable) {
            $about = null;
        }

        $formatted = $this->formatForPrompt($check);
        $prompt = SymptomGuidancePrompt::build($check, $formatted, $lang, $about);
        $model = $lang === 'mm' ? config('services.openrouter.translation_model') : null;
        $decoded = $this->ai->chatJson($prompt, 'Symptom Guidance v2', self::TIMEOUT, $model);

        if (! $this->isValidGuidance($decoded)) {
            $hasAny = $this->hasAnyLanguage($existing);
            $check->update([
                'ai_status' => $hasAny ? SymptomCheck::AI_READY : SymptomCheck::AI_FAILED,
            ]);

            return null;
        }

        $clean = $this->sanitize($decoded, (string) $check->urgency_level);
        $existing[$lang] = $clean;

        $check->update([
            'ai_status' => SymptomCheck::AI_READY,
            'ai_guidance' => $existing,
        ]);

        return $clean;
    }

    /** @return array<string, mixed>|null */
    public function translate(SymptomCheck $check, string $targetLang): ?array
    {
        $targetLang = $this->normalizeLang($targetLang);
        $existing = is_array($check->ai_guidance) ? $check->ai_guidance : [];

        if (isset($existing[$targetLang]) && $this->isValidGuidance($existing[$targetLang])) {
            return $this->sanitize($existing[$targetLang], (string) $check->urgency_level);
        }

        $sourceLang = $targetLang === 'mm' ? 'en' : 'mm';
        if (! isset($existing[$sourceLang]) || ! $this->isValidGuidance($existing[$sourceLang])) {
            return null;
        }

        $source = $this->sanitize($existing[$sourceLang], (string) $check->urgency_level);
        $model = $targetLang === 'mm' ? config('services.openrouter.translation_model') : null;
        $decoded = $this->ai->chatJson(
            SymptomGuidancePrompt::translate($source, $targetLang),
            'Symptom Guidance v2 Translate',
            self::TIMEOUT,
            $model,
        );

        if (! $this->isValidGuidance($decoded)) {
            return null;
        }

        $clean = $this->sanitize($decoded, (string) $check->urgency_level);
        $existing[$targetLang] = $clean;
        $check->update(['ai_guidance' => $existing]);

        return $clean;
    }

    /**
     * Strip unsafe water/fluid advice and unprescribed medication/NSAID/dosing advice in BOTH EN and MM,
     * and suppress comfort_tips completely when urgency is `emergency_now`.
     *
     * @param  array<string, mixed>  $guidance
     * @return array<string, mixed>
     */
    public function sanitize(array $guidance, string $urgencyLevel): array
    {
        $filterList = function (mixed $items): array {
            if (! is_array($items)) {
                return [];
            }

            $out = [];
            foreach ($items as $line) {
                if (! is_string($line)) {
                    continue;
                }
                $trimmed = trim($line);
                if ($trimmed === '' || $this->isUnsafeLine($trimmed)) {
                    continue;
                }
                $out[] = $trimmed;
                if (count($out) >= 4) {
                    break;
                }
            }

            return $out;
        };

        $summary = is_string($guidance['summary'] ?? null) ? trim($guidance['summary']) : '';
        if ($summary !== '' && $this->isUnsafeLine($summary)) {
            $summary = $urgencyLevel === 'emergency_now'
                ? 'Your answers include signs that need urgent medical care right away. This is not a medical diagnosis.'
                : 'Based on your answers, follow the care step above and watch closely for any new changes. This is not a medical diagnosis.';
        }

        return [
            'summary' => mb_substr($summary, 0, 500),
            'tell_doctor' => $filterList($guidance['tell_doctor'] ?? []),
            'comfort_tips' => $urgencyLevel === 'emergency_now'
                ? []
                : $filterList($guidance['comfort_tips'] ?? []),
            'watch_for' => $filterList($guidance['watch_for'] ?? []),
        ];
    }

    public function isUnsafeLine(string $text): bool
    {
        // 1. Water / fluids advice in English or Burmese.
        if (AiReportService::advisesWaterText($text, $text)) {
            return true;
        }
        if (preg_match('/(အရည်\s*(များများ|ပို|သောက်)|ရေ\s*(များများ|ပို)\s*သောက်|ဓာတ်ဆားရည်\s*သောက်)/u', $text) === 1) {
            return true;
        }

        // 2. Unprescribed OTC drugs, NSAIDs, steroids, antibiotics, dosing, or Burmese mixed packets (ဆေးစပ်).
        if (preg_match('/\b(ibuprofen|naproxen|diclofenac|aspirin|nsaid|amoxicillin|azithromycin|antibiotic|steroid|prednisolone|dexamethasone|antihistamine|cetirizine|omeprazole|take\s+\d+\s*(mg|tablets?|pills?)|\d+\s*mg\b)/i', $text) === 1) {
            return true;
        }
        if (preg_match('/(ဆေးစပ်|စတီးရွိုက်|ပိုးသတ်ဆေး|အကိုက်အခဲပျောက်ဆေး\s*(သောက်|ဝယ်))/u', $text) === 1) {
            return true;
        }

        return false;
    }

    /** @param  mixed  $decoded */
    private function isValidGuidance(mixed $decoded): bool
    {
        if (! is_array($decoded) || ! is_string($decoded['summary'] ?? null) || trim($decoded['summary']) === '') {
            return false;
        }

        $hasList = false;
        foreach (['tell_doctor', 'comfort_tips', 'watch_for'] as $key) {
            if (! array_key_exists($key, $decoded) || $decoded[$key] === null) {
                continue;
            }
            if (! is_array($decoded[$key])) {
                return false;
            }
            $hasList = true;
        }

        return $hasList;
    }

    private function hasAnyLanguage(array $guidance): bool
    {
        foreach (['en', 'mm'] as $l) {
            if (isset($guidance[$l]) && $this->isValidGuidance($guidance[$l])) {
                return true;
            }
        }

        return false;
    }

    private function normalizeLang(string $lang): string
    {
        return strtolower(trim($lang)) === 'mm' || strtolower(trim($lang)) === 'bur' ? 'mm' : 'en';
    }

    private function formatForPrompt(SymptomCheck $check): string
    {
        $answers = is_array($check->answers_snapshot) ? $check->answers_snapshot : [];
        $triage = is_array($check->triage_result) ? $check->triage_result : [];
        $topicsById = $this->catalog->topicsById('all');
        $areasById = $this->catalog->areasById('all');
        $contextLabels = $this->catalog->contextLabels();

        $areaNames = array_map(fn ($id) => $areasById[$id]['label_en'] ?? $id, $answers['area_ids'] ?? []);
        $topicNames = array_map(fn ($id) => $topicsById[$id]['title_en'] ?? $id, $answers['topic_ids'] ?? []);

        $lines = [
            'Body areas: '.($areaNames !== [] ? implode(', ', $areaNames) : 'Not specified'),
            'Symptoms: '.($topicNames !== [] ? implode(', ', $topicNames) : 'Not specified'),
            'Urgency level: '.$check->urgency_level.' ('.$triage['action_en'].')',
        ];

        $warnings = $triage['warnings'] ?? [];
        if ($warnings !== []) {
            $lines[] = 'Checked warning signs:';
            foreach ($warnings as $w) {
                $lines[] = '- ['.$w['level'].'] '.($w['sign_en'] ?? '');
            }
        } else {
            $lines[] = 'Checked warning signs: None checked.';
        }

        if (! empty($answers['emergency_not_sure'])) {
            $lines[] = 'Emergency checklist note: User tapped "Not sure".';
        }
        if (! empty($answers['urgent_not_sure'])) {
            $lines[] = 'Urgent checklist note: User tapped "Not sure".';
        }

        foreach (['duration', 'severity', 'trend'] as $k) {
            if (! empty($answers[$k])) {
                $label = $contextLabels[$k][$answers[$k]]['en'] ?? $answers[$k];
                $lines[] = ucfirst($k).': '.$label;
            }
        }

        return implode("\n", $lines);
    }
}
