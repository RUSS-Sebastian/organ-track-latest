<?php

namespace App\Services;

use App\Models\OpenSign;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\SymptomCheck;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * Keeps serious warning signs and a fever open, and decides what to ask again.
 * A serious sign closes only when the user says they saw a doctor; a fever is
 * watched until a few days after the user says it has gone (spec: open signs).
 */
class OpenSignService
{
    public const ANSWERS = ['still_there', 'went_away', 'saw_doctor'];

    /** Chronic non-emergency numeric sign codes eligible for a 30-day doctor-known snooze. */
    public const SNOOZEABLE_CODES = [
        'TREND-BP-01B#904',
        'TREND-BP-01B#905',
        'TREND-BP-01B#906',
        'TREND-SUGAR-01R#905',
        'TREND-SUGAR-01R#906',
        'TREND-WEIGHT-01#903',
        'TREND-WEIGHT-01#904',
    ];

    /** @var Collection<int, QuestionOption>|null the weekly list's options by number */
    private ?Collection $sweepOptions = null;
    /** @var list<int>|null */
    private ?array $sweepPrivate = null;

    /**
     * Open signs from the warnings a submission returned.
     *
     * @param  list<array<string, mixed>>  $warnings
     */
    public function openFromWarnings(User $user, array $warnings, string $date): void
    {
        $config = config('check_in.open_signs');
        $sweepCode = config('check_in.sweep_code');
        $extraCodes = $config['serious_codes'] ?? [];

        foreach ($warnings as $warning) {
            $code = (string) ($warning['code'] ?? '');
            $number = (int) ($warning['option_no'] ?? 0);
            $level = (string) ($warning['level'] ?? '');
            $signKey = "{$code}#{$number}";
            $serious = in_array($level, $config['serious_levels'], true);
            $chronicSeeSoon = $level === 'see_soon' && in_array($signKey, self::SNOOZEABLE_CODES, true);

            if ($code === $sweepCode) {
                if ($number === $config['fever_option']) {
                    $this->openFever($user, $config['fever_code'], $date);
                } elseif ($serious) {
                    $this->openSerious($user, $signKey, $date);
                }
            } elseif ($code === 'SYMPTOM' && $serious && isset($warning['question_id'])) {
                $this->openSerious($user, 'SYMPTOM#'.(int) $warning['question_id'].'#'.$number, $date);
            } elseif (($serious && ($this->isSeriousCode($code, $sweepCode, $extraCodes, $config['fever_questions'] ?? []))) || $chronicSeeSoon) {
                $this->openSerious($user, $signKey, $date);
            }
        }
    }

    /**
     * Open serious follow-up signs and/or fever watch from a Symptom Check v2 submission.
     *
     * @param  array<string, mixed>  $triageResult
     * @return list<int>
     */
    public function openFromSymptomCheck(User $user, SymptomCheck $check, array $triageResult, string $date): array
    {
        $seriousLevels = config('check_in.open_signs.serious_levels', ['emergency_now', 'urgent_today']);
        $openedIds = [];

        foreach ($triageResult['warnings'] ?? [] as $warning) {
            if (! is_array($warning)) {
                continue;
            }
            $level = (string) ($warning['level'] ?? '');
            $signCode = (string) ($warning['sign_code'] ?? '');
            if ($signCode === '' || ! in_array($level, $seriousLevels, true)) {
                continue;
            }
            if (in_array($signCode, ['SCV2#ESCALATED', 'SCV2#NOTSURE_E'], true)) {
                $signCode = $signCode.'#'.$check->id;
            }

            $existing = $this->openRow($user, $signCode);
            if ($existing) {
                $openedIds[] = $existing->id;
                continue;
            }

            $created = OpenSign::create([
                'user_id' => $user->id,
                'sign_code' => mb_substr($signCode, 0, 32),
                'source' => OpenSign::SOURCE_SYMPTOM_CHECK,
                'symptom_check_id' => $check->id,
                'status' => OpenSign::STATUS_ACTIVE,
                'opened_on' => $date,
                'last_asked_on' => $date,
            ]);
            $openedIds[] = $created->id;
        }

        if (! empty($triageResult['opens_fever_watch'])) {
            $feverCode = (string) config('check_in.open_signs.fever_code', 'SIGN-FEVER-01');
            $existingFever = $this->openRow($user, $feverCode);
            if ($existingFever) {
                $existingFever->update(['fever_ended_on' => null, 'last_asked_on' => $date]);
                $openedIds[] = $existingFever->id;
            } else {
                $createdFever = OpenSign::create([
                    'user_id' => $user->id,
                    'sign_code' => $feverCode,
                    'source' => OpenSign::SOURCE_SYMPTOM_CHECK,
                    'symptom_check_id' => $check->id,
                    'status' => OpenSign::STATUS_FEVER_WATCH,
                    'opened_on' => $date,
                    'last_asked_on' => $date,
                ]);
                $openedIds[] = $createdFever->id;
            }
        }

        return array_values(array_unique($openedIds));
    }

    /** Close any active follow-up signs opened by a Symptom Check v2 when the user saw a doctor. */
    public function markSymptomCheckSeenByDoctor(User $user, SymptomCheck $check, string $date): void
    {
        $ids = array_values(array_filter(array_map('intval', (array) ($check->open_sign_ids ?? []))));

        OpenSign::open()
            ->where('user_id', $user->id)
            ->where(function ($q) use ($check, $ids) {
                $q->where('symptom_check_id', $check->id);
                if ($ids !== []) {
                    $q->orWhereIn('id', $ids);
                }
            })
            ->update([
                'status' => OpenSign::STATUS_CLINIC_SEEN,
                'resolved_on' => $date,
            ]);
    }

    /**
     * When the user revises today's answers, close out any open signs that were only
     * created today if their triggering warning is no longer present in the new answers.
     *
     * @param  list<array<string, mixed>>  $warnings
     */
    public function reconcileSameDay(User $user, array $warnings, string $date): void
    {
        $config = config('check_in.open_signs');
        $sweepCode = config('check_in.sweep_code');
        $extraCodes = $config['serious_codes'] ?? [];
        $keepCodes = [];

        foreach ($warnings as $warning) {
            $code = (string) ($warning['code'] ?? '');
            $number = (int) ($warning['option_no'] ?? 0);
            $level = (string) ($warning['level'] ?? '');
            $signKey = "{$code}#{$number}";
            $serious = in_array($level, $config['serious_levels'], true);
            $chronicSeeSoon = $level === 'see_soon' && in_array($signKey, self::SNOOZEABLE_CODES, true);

            if ($code === $sweepCode && $number === $config['fever_option']) {
                $keepCodes[] = $config['fever_code'];
            } elseif ($code === $sweepCode && $serious) {
                $keepCodes[] = $signKey;
            } elseif (($serious && $this->isSeriousCode($code, $sweepCode, $extraCodes, $config['fever_questions'] ?? [])) || $chronicSeeSoon) {
                $keepCodes[] = $signKey;
            }
        }

        OpenSign::open()
            ->where('user_id', $user->id)
            ->whereDate('opened_on', $date)
            ->where('source', OpenSign::SOURCE_CHECK_IN)
            ->where('sign_code', 'not like', 'SYMPTOM#%')
            ->where('sign_code', 'not like', 'SCV2#%')
            ->when($keepCodes !== [], fn ($q) => $q->whereNotIn('sign_code', $keepCodes))
            ->delete();
    }

    private function isSeriousCode(string $code, string $sweepCode, array $extraCodes, array $feverQuestions): bool
    {
        if (in_array($code, $extraCodes, true)) {
            return true;
        }

        return str_starts_with($code, 'SIGN-')
            && $code !== $sweepCode
            && ! in_array($code, $feverQuestions, true);
    }

    /**
     * What to ask today. Read-only.
     *
     * @return array{fever: bool, signs: Collection<int, OpenSign>}
     */
    public function dueFor(User $user, CarbonImmutable $today): array
    {
        $config = config('check_in.open_signs');
        $day = $today->toDateString();

        $fever = false;
        $feverRow = $this->openRow($user, $config['fever_code']);
        if ($feverRow) {
            // Reading never closes a watch: a wrong device date must not end it. resolveExpired() does that on submit.
            if (! $this->windowOver($feverRow, $day)) {
                $fever = $feverRow->last_asked_on === null || $feverRow->last_asked_on->toDateString() < $day;
            }
        }

        $signs = OpenSign::where('user_id', $user->id)
            ->where('status', OpenSign::STATUS_ACTIVE)
            ->where(fn ($q) => $q->whereNull('last_asked_on')->orWhere('last_asked_on', '<', $day))
            ->where(fn ($q) => $q->whereNull('snoozed_until')->orWhere('snoozed_until', '<', $day))
            ->orderBy('id')
            ->get();

        return ['fever' => $fever, 'signs' => $signs];
    }

    /** Only chronic non-emergency numeric signs may be snoozed; red-flag symptoms never are. */
    public function canSnooze(OpenSign $sign): bool
    {
        return in_array((string) $sign->sign_code, self::SNOOZEABLE_CODES, true);
    }

    /**
     * Unsnoozed open signs (for Home and Clinic Summary) plus count of currently snoozed ones.
     *
     * @return array{open_signs: list<array<string, mixed>>, snoozed_count: int}
     */
    public function summarizeOpenSigns(User $user, string $day): array
    {
        $signs = OpenSign::open()
            ->where('user_id', $user->id)
            ->orderBy('opened_on')
            ->orderBy('id')
            ->get();

        if ($signs->isEmpty()) {
            return ['open_signs' => [], 'snoozed_count' => 0];
        }

        [$snoozed, $visible] = $signs->partition(
            fn (OpenSign $sign) => $sign->snoozed_until !== null && $sign->snoozed_until->toDateString() >= $day
        );

        $openSigns = $visible->map(function (OpenSign $sign) {
            $resolved = $this->summaryLabel($sign);

            return [
                'id' => $sign->id,
                'sign_code' => $sign->sign_code,
                'status' => $sign->status,
                'opened_on' => $sign->opened_on->toDateString(),
                'label_en' => $resolved['en'],
                'label_mm' => $resolved['mm'] ?: $resolved['en'],
                'sensitive' => (bool) ($resolved['sensitive'] ?? false),
                'snoozeable' => $this->canSnooze($sign),
            ];
        })->values()->all();

        return [
            'open_signs' => $openSigns,
            'snoozed_count' => $snoozed->count(),
        ];
    }

    /** @return list<array<string, mixed>> */
    public function activeSummaries(User $user, string $day): array
    {
        return $this->summarizeOpenSigns($user, $day)['open_signs'];
    }

    /** @return array{en: string, mm: ?string, sensitive: bool} */
    private function summaryLabel(OpenSign $sign): array
    {
        if ($sign->sign_code === config('check_in.open_signs.fever_code')) {
            return [
                'en' => 'Fever watch (active or recent fever)',
                'mm' => 'အဖျား စောင့်ကြည့်မှု (လက်ရှိ သို့မဟုတ် မကြာသေးမီက အဖျား)',
                'sensitive' => false,
            ];
        }

        return $this->signText($sign);
    }

    /** Closes a fever watch whose window after "it has gone" is over. Called on submit, with the server-checked date. */
    public function resolveExpired(User $user, string $date): void
    {
        $fever = $this->openRow($user, config('check_in.open_signs.fever_code'));
        if ($fever && $this->windowOver($fever, $date)) {
            $fever->update(['status' => OpenSign::STATUS_RESOLVED, 'resolved_on' => $date]);
        }
    }

    /**
     * Part A of the fever question moves the end date; answering either part counts as asked today.
     *
     * A serious answer (an emergency or urgent option, in either part) keeps the watch open: the end date is cleared.
     *
     * @param  array<string, list<int>>  $chosen  ParsedAnswers::$chosen
     * @param  list<array<string, mixed>>  $warnings  the submission's warnings
     */
    public function recordFeverAnswers(User $user, array $chosen, string $date, array $warnings = []): void
    {
        $config = config('check_in.open_signs');
        [$partA, $partB] = $config['fever_questions'];

        $a = $chosen[$partA] ?? [];
        $b = $chosen[$partB] ?? [];
        $fever = $this->openRow($user, $config['fever_code']);
        if (! $fever || ($a === [] && $b === [])) {
            return;
        }

        $changes = ['last_asked_on' => $date];
        if (in_array(3, $a, true)) {
            // "It has gone now": the watch runs a few more days from this date.
            $changes['fever_ended_on'] = $fever->fever_ended_on ?? $date;
        } elseif (array_intersect($a, [1, 2, 4]) !== []) {
            $changes['fever_ended_on'] = null;
        }
        $serious = collect($warnings)->contains(fn ($w) => in_array($w['code'] ?? null, $config['fever_questions'], true)
            && in_array($w['level'] ?? '', $config['serious_levels'], true));
        if ($serious) {
            $changes['fever_ended_on'] = null;
        }
        $fever->update($changes);
    }

    /**
     * The user's answers about signs that are still open. Anything that is not
     * the user's own open sign, or not a known answer, is ignored.
     *
     * @return list<array<string, mixed>> the warnings of signs the user says are still there
     */
    public function applyFollowUps(User $user, mixed $items, string $date): array
    {
        if (! is_array($items)) {
            return [];
        }

        $warnings = [];
        $seen = [];
        // At most 50 answers, and the first answer for a sign wins.
        foreach (array_slice($items, 0, 50) as $item) {
            $id = is_array($item) ? ($item['id'] ?? null) : null;
            $answer = is_array($item) ? ($item['answer'] ?? null) : null;
            if ((! is_int($id) && ! (is_string($id) && ctype_digit($id))) || ! in_array($answer, self::ANSWERS, true)) {
                continue;
            }

            if (isset($seen[(int) $id])) {
                continue;
            }
            $seen[(int) $id] = true;

            $sign = OpenSign::where('user_id', $user->id)->where('status', OpenSign::STATUS_ACTIVE)->find((int) $id);
            if (! $sign) {
                continue;
            }

            if ($answer === 'saw_doctor') {
                $sign->update(['status' => OpenSign::STATUS_CLINIC_SEEN, 'resolved_on' => $date]);

                continue;
            }

            $sign->update(['last_asked_on' => $date]);
            if ($answer === 'still_there') {
                if (($option = $this->optionFor($sign)) && $option->warning_level) {
                    $warnings[] = WarningFactory::make(config('check_in.sweep_code'), $option) + ['still_there' => true];
                } elseif ($symWarn = SymptomRedFlagRules::warningForSignCode((string) $sign->sign_code)) {
                    $warnings[] = $symWarn + ['still_there' => true];
                } elseif ($nonSweep = $this->nonSweepStillThereWarning($sign)) {
                    $warnings[] = $nonSweep + ['still_there' => true];
                }
            }
        }

        return $warnings;
    }

    /** @return array{en: string, mm: ?string, sensitive: bool} */
    public function signText(OpenSign $sign): array
    {
        if ($scv2 = $this->symptomCheckV2Text($sign)) {
            return $scv2;
        }

        if ($symptom = SymptomRedFlagRules::signLabel((string) $sign->sign_code)) {
            return $symptom;
        }

        $option = $this->optionFor($sign);
        if ($option !== null) {
            $this->sweepPrivate ??= Question::where('code', config('check_in.sweep_code'))->value('config')['private'] ?? [];

            return [
                'en' => $option->option_text_en,
                'mm' => $option->option_text_mm ?? 'သင်ပြောခဲ့တဲ့ သတိပေး လက္ခဏာ',
                'sensitive' => in_array($option->option_no, $this->sweepPrivate, true),
            ];
        }

        if ($resolved = $this->nonSweepLabel((string) $sign->sign_code)) {
            return $resolved;
        }

        return [
            'en' => 'A warning sign you told us about',
            'mm' => 'သင်ပြောခဲ့တဲ့ သတိပေး လက္ခဏာ',
            'sensitive' => false,
        ];
    }

    private function windowOver(OpenSign $fever, string $date): bool
    {
        $ended = $fever->fever_ended_on;

        return $ended !== null && $ended->copy()->addDays(config('check_in.open_signs.fever_days_after'))->toDateString() < $date;
    }

    private function openRow(User $user, string $code): ?OpenSign
    {
        return OpenSign::open()->where('user_id', $user->id)->where('sign_code', $code)->first();
    }

    private function openFever(User $user, string $code, string $date): void
    {
        $existing = $this->openRow($user, $code);
        if ($existing) {
            $existing->update(['fever_ended_on' => null, 'last_asked_on' => $date]);

            return;
        }

        OpenSign::create([
            'user_id' => $user->id, 'sign_code' => $code, 'status' => OpenSign::STATUS_FEVER_WATCH,
            'opened_on' => $date, 'last_asked_on' => $date,
        ]);
    }

    private function openSerious(User $user, string $code, string $date): void
    {
        if ($this->openRow($user, $code)) {
            return;
        }

        OpenSign::create([
            'user_id' => $user->id, 'sign_code' => $code, 'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => $date, 'last_asked_on' => $date,
        ]);
    }

    private function optionFor(OpenSign $sign): ?QuestionOption
    {
        $sweepCode = config('check_in.sweep_code');
        if (! str_starts_with((string) $sign->sign_code, "{$sweepCode}#")) {
            return null;
        }
        $this->sweepOptions ??= QuestionOption::where('question_id', Question::where('code', $sweepCode)->value('id'))
            ->get()->keyBy('option_no');
        $number = substr(strrchr($sign->sign_code, '#') ?: '', 1);

        return ctype_digit($number) ? $this->sweepOptions->get((int) $number) : null;
    }

    /** @var array<string, array{en: string, mm: string, sensitive: bool}> */
    private const NUMERIC_SIGN_LABELS = [
        'TREND-BP-01B#901' => [
            'en' => 'Very high blood pressure (180/120 or higher)',
            'mm' => 'သွေးပေါင်ချိန် အလွန်မြင့်နေခြင်း (၁၈၀/၁၂၀ သို့မဟုတ် အထက်)',
            'sensitive' => false,
        ],
        'TREND-BP-01B#902' => [
            'en' => 'High blood pressure in pregnancy (140/90 or higher)',
            'mm' => 'ကိုယ်ဝန်ဆောင်စဉ် သွေးပေါင်ချိန် မြင့်နေခြင်း (၁၄၀/၉၀ သို့မဟုတ် အထက်)',
            'sensitive' => false,
        ],
        'TREND-BP-01B#904' => [
            'en' => 'Blood pressure has stayed elevated across check-in days',
            'mm' => 'စစ်ဆေးသည့် ရက်များအတွင်း သွေးပေါင်ချိန် ဆက်လက် မြင့်တက်နေခြင်း',
            'sensitive' => false,
        ],
        'TREND-BP-01B#905' => [
            'en' => 'Blood pressure above guide level across recent check-ins',
            'mm' => 'မကြာသေးမီက စစ်ဆေးမှုများတွင် သွေးပေါင်ချိန် လမ်းညွှန်ပမာဏထက် ကျော်လွန်နေခြင်း',
            'sensitive' => false,
        ],
        'TREND-BP-01B#906' => [
            'en' => 'Low blood pressure warning reading',
            'mm' => 'သွေးပေါင်ချိန် နည်းနေသည့် သတိပေးချက်',
            'sensitive' => false,
        ],
        'TREND-SUGAR-01R#902' => [
            'en' => 'Severe low blood sugar (under 54 mg/dL)',
            'mm' => 'သွေးချို အလွန်နည်းနေခြင်း (၅၄ mg/dL အောက်)',
            'sensitive' => false,
        ],
        'TREND-SUGAR-01R#905' => [
            'en' => 'Blood sugar has stayed above target across check-ins',
            'mm' => 'စစ်ဆေးမှုများအတွင်း သွေးတွင်းသကြားဓာတ် သတ်မှတ်ပမာဏထက် ဆက်မြင့်နေခြင်း',
            'sensitive' => false,
        ],
        'TREND-SUGAR-01R#906' => [
            'en' => 'Blood sugar above usual target',
            'mm' => 'သွေးတွင်းသကြားဓာတ် ပုံမှန် သတ်မှတ်ပမာဏထက် များနေခြင်း',
            'sensitive' => false,
        ],
        'TREND-SUGAR-01R#907' => [
            'en' => 'Very high blood sugar during pregnancy (250 mg/dL or higher)',
            'mm' => 'ကိုယ်ဝန်ဆောင်စဉ် သွေးချို အလွန်မြင့်နေခြင်း (၂၅၀ mg/dL နှင့်အထက်)',
            'sensitive' => false,
        ],
        'TREND-SUGAR-01R#908' => [
            'en' => 'High blood sugar during pregnancy (180 mg/dL or higher)',
            'mm' => 'ကိုယ်ဝန်ဆောင်စဉ် သွေးချို မြင့်နေခြင်း (၁၈၀ mg/dL နှင့်အထက်)',
            'sensitive' => false,
        ],
        'TREND-WEIGHT-01#902' => [
            'en' => 'Very low BMI (under 16.0)',
            'mm' => 'BMI အလွန်နည်းနေခြင်း (၁၆.၀ အောက်)',
            'sensitive' => false,
        ],
        'TREND-WEIGHT-01#903' => [
            'en' => 'Low BMI (16.0–16.9)',
            'mm' => 'BMI နည်းနေခြင်း (၁၆.၀–၁၆.၉)',
            'sensitive' => false,
        ],
        'TREND-WEIGHT-01#904' => [
            'en' => 'High BMI (23.0 or higher) with high waist or metabolic condition',
            'mm' => 'BMI မြင့်ခြင်း (၂၃.၀ နှင့်အထက်) နှင့် ခါးလုံးပတ် သို့မဟုတ် ရောဂါအခံရှိခြင်း',
            'sensitive' => false,
        ],
    ];

    /** @return array<string, mixed>|null */
    private function nonSweepStillThereWarning(OpenSign $sign): ?array
    {
        if (str_starts_with((string) $sign->sign_code, 'SCV2#')) {
            $checkLevel = $sign->symptomCheck?->urgency_level;
            $catalogItem = app(SymptomCheckCatalog::class)->findCheckBySignCode((string) $sign->sign_code);
            if ($catalogItem !== null) {
                $level = $this->moreUrgentLevel($catalogItem['level'], $checkLevel);

                return WarningFactory::custom(
                    'SCV2',
                    $catalogItem['option_no'],
                    $level,
                    $catalogItem['en'],
                    $catalogItem['mm'],
                );
            }
            $text = $this->signText($sign);
            $level = in_array($checkLevel, ['emergency_now', 'urgent_today'], true)
                ? $checkLevel
                : 'urgent_today';
            $optionNo = $sign->symptom_check_id ? (990000 + (int) $sign->symptom_check_id) : 990;

            return WarningFactory::custom('SCV2', $optionNo, $level, $text['en'], $text['mm']);
        }

        if (! preg_match('/^([A-Z0-9-]+)#(\d+)$/', (string) $sign->sign_code, $m)) {
            return null;
        }
        [$code, $optNo] = [$m[1], (int) $m[2]];

        $optLevel = null;
        if (! isset(self::NUMERIC_SIGN_LABELS[(string) $sign->sign_code])) {
            $q = Question::with('options')->where('code', $code)->first();
            $optLevel = $q?->options->firstWhere('option_no', $optNo)?->warning_level;
        }

        $level = $optLevel ?? ($this->canSnooze($sign) ? 'see_soon' : 'urgent_today');
        $text = $this->signText($sign);

        return WarningFactory::custom($code, $optNo, $level, $text['en'], $text['mm']);
    }

    /** @return array{en: string, mm: ?string, sensitive: bool}|null */
    private function symptomCheckV2Text(OpenSign $sign): ?array
    {
        $code = (string) $sign->sign_code;
        if (! str_starts_with($code, 'SCV2#')) {
            return null;
        }

        if ($found = app(SymptomCheckCatalog::class)->findCheckBySignCode($code)) {
            return [
                'en' => $found['en'],
                'mm' => $found['mm'],
                'sensitive' => $found['sensitive'],
            ];
        }

        if ($code === 'SCV2#NOTSURE_E' || str_starts_with($code, 'SCV2#NOTSURE_E#')) {
            return [
                'en' => 'Not sure about emergency warning signs during a symptom check',
                'mm' => 'လက္ခဏာ စစ်ဆေးစဉ် အရေးပေါ် သတိပေး လက္ခဏာ ရှိ/မရှိ မသေချာခြင်း',
                'sensitive' => (bool) ($sign->symptomCheck?->sensitive ?? false),
            ];
        }

        $check = $sign->symptomCheck;
        if ($check) {
            return [
                'en' => $check->title_en.' (symptom check follow-up)',
                'mm' => $check->title_mm.' (လက္ခဏာ စစ်ဆေးမှု ဆက်လက်စောင့်ကြည့်ရန်)',
                'sensitive' => (bool) $check->sensitive,
            ];
        }

        return [
            'en' => 'Symptom warning sign you checked earlier',
            'mm' => 'ယခင်စစ်ဆေးခဲ့သည့် သတိပေး လက္ခဏာ',
            'sensitive' => false,
        ];
    }

    /** @return array{en: string, mm: ?string, sensitive: bool}|null */
    private function nonSweepLabel(string $signCode): ?array
    {
        if (isset(self::NUMERIC_SIGN_LABELS[$signCode])) {
            return self::NUMERIC_SIGN_LABELS[$signCode];
        }

        if (! preg_match('/^([A-Z0-9-]+)#(\d+)$/', $signCode, $m)) {
            return null;
        }
        [$code, $optNo] = [$m[1], (int) $m[2]];
        $q = Question::with('options')->where('code', $code)->first();
        if (! $q) {
            return null;
        }
        $opt = $q->options->firstWhere('option_no', $optNo);
        if ($opt) {
            return [
                'en' => $opt->option_text_en,
                'mm' => $opt->option_text_mm ?? $opt->option_text_en,
                'sensitive' => (bool) ($q->config['sensitive'] ?? false),
            ];
        }

        return [
            'en' => ($q->question_text_en ?: $code),
            'mm' => ($q->question_text_mm ?: $q->question_text_en ?: $code),
            'sensitive' => (bool) ($q->config['sensitive'] ?? false),
        ];
    }

    private function moreUrgentLevel(string $baseLevel, ?string $candidateLevel): string
    {
        if (! is_string($candidateLevel) || $candidateLevel === '') {
            return $baseLevel;
        }
        $order = array_flip(config('check_in.level_order'));
        if (! isset($order[$candidateLevel])) {
            return $baseLevel;
        }
        $baseRank = $order[$baseLevel] ?? PHP_INT_MAX;

        return $order[$candidateLevel] < $baseRank ? $candidateLevel : $baseLevel;
    }
}
