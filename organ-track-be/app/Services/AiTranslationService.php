<?php

namespace App\Services;

use App\Models\AiReport;
use App\Models\HealthReportOrgan;
use App\Prompts\BurmeseTranslationPrompt;
use Illuminate\Database\Eloquent\Model;

/**
 * Burmese copy of an AI report's text, made on demand and saved inside the
 * report's own `ai_response` JSON under the key `mm` (no extra table). A report
 * is translated at most once; failures save nothing, so the user can retry.
 *
 * The AI's English text and scores are never touched.
 */
class AiTranslationService
{
    // Translating one report is a short call, but some models are slow.
    public const TIMEOUT = 90;

    /** ai_response field => "string" or "list" */
    private const ORGAN_FIELDS = [
        'summary' => 'string',
        'positive_effects' => 'list',
        'negative_effects' => 'list',
        'identified_conditions' => 'list',
        'recommendations' => 'list',
    ];

    private const SYMPTOM_FIELDS = [
        'possible_indicators' => 'list',
        'immediate_recommendations' => 'list',
        'lifestyle_adjustments' => 'list',
        'seek_medical_help_if' => 'list',
    ];

    public function __construct(private OpenRouterClient $ai)
    {
    }

    /** Burmese text of a daily organ result (saved copy, or translate and save). Null on failure. */
    public function organReport(HealthReportOrgan $row): ?array
    {
        return $this->burmese($row, self::ORGAN_FIELDS);
    }

    /** Burmese text of a symptom report (saved copy, or translate and save). Null on failure. */
    public function symptomReport(AiReport $report): ?array
    {
        return $this->burmese($report, self::SYMPTOM_FIELDS);
    }

    /** API shape of a daily organ result's Burmese copy. */
    public static function organPayload(array $mm): array
    {
        return [
            'summary' => $mm['summary'],
            'positiveHabits' => $mm['positive_effects'],
            'negativeHabits' => $mm['negative_effects'],
            'conditions' => $mm['identified_conditions'],
            'recommendations' => $mm['recommendations'],
        ];
    }

    /** API shape of a symptom report's Burmese copy. */
    public static function symptomPayload(array $mm): array
    {
        return [
            'indicators' => $mm['possible_indicators'],
            'immediateRecommendations' => $mm['immediate_recommendations'],
            'lifestyleAdjustments' => $mm['lifestyle_adjustments'],
            'seekMedical' => $mm['seek_medical_help_if'],
        ];
    }

    /** The saved Burmese copy of an organ result in API shape, or null if there is none yet. */
    public static function savedOrganPayload(?array $aiResponse): ?array
    {
        $mm = self::validSaved($aiResponse, self::ORGAN_FIELDS);

        return $mm === null ? null : self::organPayload($mm);
    }

    /** The saved Burmese copy of a symptom report in API shape, or null if there is none yet. */
    public static function savedSymptomPayload(?array $aiResponse): ?array
    {
        $mm = self::validSaved($aiResponse, self::SYMPTOM_FIELDS);

        return $mm === null ? null : self::symptomPayload($mm);
    }

    /**
     * @param  array<string, string>  $fields
     */
    private function burmese(Model $model, array $fields): ?array
    {
        $aiResponse = is_array($model->ai_response) ? $model->ai_response : [];

        $saved = self::validSaved($aiResponse, $fields);
        if ($saved !== null) {
            return $saved;
        }

        $source = $this->source($aiResponse, $fields);
        // Nothing to translate (e.g. the AI failed earlier): save the empty copy, no AI call.
        $mm = $this->isEmpty($source) ? $source : $this->translate($source, $fields);
        if ($mm === null) {
            return null;
        }

        $model->ai_response = array_merge($aiResponse, ['mm' => $mm]);
        $model->save();

        return $mm;
    }

    /** The English fields we translate, cleaned up. */
    private function source(array $aiResponse, array $fields): array
    {
        $source = [];
        foreach ($fields as $field => $type) {
            $value = $aiResponse[$field] ?? null;
            if ($type === 'string') {
                $source[$field] = is_string($value) ? trim($value) : '';
            } else {
                $items = is_array($value) ? array_filter($value, 'is_string') : [];
                $source[$field] = array_values(array_filter(array_map('trim', $items), fn ($s) => $s !== ''));
            }
        }

        return $source;
    }

    private function isEmpty(array $source): bool
    {
        foreach ($source as $value) {
            if ($value !== '' && $value !== []) {
                return false;
            }
        }

        return true;
    }

    /**
     * Ask the AI. Accept the answer only if it has every key, with the same
     * number of items in each list and no blank text; otherwise null.
     */
    private function translate(array $source, array $fields): ?array
    {
        $decoded = $this->ai->chatJson(
            BurmeseTranslationPrompt::build($source),
            'Burmese translation AI',
            self::TIMEOUT,
            config('services.openrouter.translation_model'),
        );
        if ($decoded === null) {
            return null;
        }

        $mm = [];
        foreach ($fields as $field => $type) {
            $value = $decoded[$field] ?? null;
            if ($type === 'string') {
                if (!is_string($value) || (trim($value) === '' && $source[$field] !== '') || ($source[$field] !== '' && !self::looksBurmese($value))) {
                    return null;
                }
                $mm[$field] = trim($value);
            } else {
                if (!is_array($value) || !array_is_list($value) || count($value) !== count($source[$field])) {
                    return null;
                }
                foreach ($value as $item) {
                    if (!is_string($item) || !self::looksBurmese($item)) {
                        return null;
                    }
                }
                $mm[$field] = array_map('trim', $value);
            }
        }

        return $mm;
    }

    /**
     * Is this really Burmese? Some models answer in the wrong script, or with
     * placeholder text that still has the right JSON shape. Require Myanmar-script
     * characters, and no more letters of other scripts than Myanmar characters
     * (a Latin medical term in brackets is fine).
     */
    private static function looksBurmese(string $text): bool
    {
        $burmese = preg_match_all('/[\x{1000}-\x{109F}]/u', $text);
        $otherLetters = preg_match_all('/(?![\x{1000}-\x{109F}])\p{L}/u', $text);

        return $burmese >= 1 && $burmese >= $otherLetters;
    }

    /** The saved `mm` copy if it has every field in the right shape. */
    private static function validSaved(?array $aiResponse, array $fields): ?array
    {
        $mm = $aiResponse['mm'] ?? null;
        if (!is_array($mm)) {
            return null;
        }

        $clean = [];
        foreach ($fields as $field => $type) {
            $value = $mm[$field] ?? null;
            if ($type === 'string') {
                if (!is_string($value)) {
                    return null;
                }
            } elseif (!is_array($value) || !array_is_list($value) || array_filter($value, fn ($i) => !is_string($i)) !== []) {
                return null;
            }
            $clean[$field] = $value;
        }

        return $clean;
    }
}
