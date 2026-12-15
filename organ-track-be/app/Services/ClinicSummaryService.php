<?php

namespace App\Services;

use App\Models\AiReport;
use App\Models\HealthReport;
use App\Models\Question;
use App\Models\SymptomCheck;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Builds a deterministic, read-only clinical summary (7, 14, or 30 days) that a patient
 * can show to their doctor or health worker. Never calls an AI model and never renders a diagnosis.
 */
class ClinicSummaryService
{
    private NumericWarningService $numericWarnings;

    private OpenSignService $openSigns;

    public function __construct(
        private HabitBuildUpService $buildUp,
        private HealthProfileService $profiles,
        ?NumericWarningService $numericWarnings = null,
        ?OpenSignService $openSigns = null,
    ) {
        $this->numericWarnings = $numericWarnings ?? app(NumericWarningService::class);
        $this->openSigns = $openSigns ?? app(OpenSignService::class);
    }

    /** @return array<string, mixed> */
    public function build(User $user, CarbonImmutable $today, int $days = 30): array
    {
        $today = $today->startOfDay();
        $days = in_array($days, [7, 14, 30], true) ? $days : 30;
        $end = $today->toDateString();
        $start = $today->subDays($days - 1)->toDateString();
        $signSummary = $this->openSigns->summarizeOpenSigns($user, $end);

        return [
            'days' => $days,
            'start_date' => $start,
            'end_date' => $end,
            'check_in_days' => $this->checkInDays($user, $start, $end),
            'profile' => $this->patientBackground($user, $today, $end),
            'open_signs' => $signSummary['open_signs'],
            'snoozed_count' => $signSummary['snoozed_count'],
            'recent_warnings' => $this->recentWarnings($user, $start, $end),
            'recent_symptom_checks' => $this->recentSymptomChecks($user, $start, $end),
            ...$this->measurementsAndMood($user, $start, $end),
            'medication_adherence' => $this->medicationAdherence($user, $start, $end),
            'habits' => $this->habitHighlights($user, $end),
        ];
    }

    /** @return array<string, list<array<string, mixed>>> */
    public function measurementsFor(User $user, string $start, string $end): array
    {
        return $this->measurementsAndMood($user, $start, $end, false)['measurements'];
    }

    private function checkInDays(User $user, string $start, string $end): int
    {
        $reportDates = HealthReport::where('user_id', $user->id)
            ->whereDate('report_date', '>=', $start)
            ->whereDate('report_date', '<=', $end)
            ->pluck('report_date')
            ->map(fn ($d) => substr((string) $d, 0, 10))
            ->all();

        $answerDates = DB::table('user_answers')
            ->where('user_id', $user->id)
            ->whereNull('ai_report_id')
            ->whereDate('answered_date', '>=', $start)
            ->whereDate('answered_date', '<=', $end)
            ->pluck('answered_date')
            ->map(fn ($d) => substr((string) $d, 0, 10))
            ->all();

        return count(array_unique([...$reportDates, ...$answerDates]));
    }

    /** @return array<string, mixed> */
    private function patientBackground(User $user, CarbonImmutable $today, string $end): array
    {
        $profile = $this->safeProfile($user);
        $sections = $profile?->sections ?? [];

        $birthYear = $sections['body']['birth_year'] ?? null;
        $age = is_numeric($birthYear) ? ((int) $today->year - (int) $birthYear) : null;

        [$pregnant, $pregnancyWeeks] = $this->pregnancyContext($user, $sections, $profile?->section_dates['sex_health'] ?? null, $end);

        return [
            'has_profile' => $profile !== null && $sections !== [],
            'age' => $age,
            'gender' => (string) $user->gender,
            'pregnant' => $pregnant,
            'pregnancy_weeks' => $pregnancyWeeks,
            'conditions' => $this->pickedLabels($sections['conditions'] ?? [], HealthProfileSummary::CONDITION_NAMES),
            'medicines' => $this->pickedLabels($sections['medicines'] ?? [], HealthProfileSummary::MEDICINE_NAMES),
            'medicine_details' => $this->medicineDetails($sections['medicines'] ?? []),
            'allergies' => $this->pickedLabels($sections['allergies'] ?? [], HealthProfileSummary::ALLERGY_NAMES),
            'removed_organs' => $profile ? $this->profiles->removedScoredOrgans($profile, (string) $user->gender) : [],
            'section_dates' => is_array($profile?->section_dates) ? $profile->section_dates : [],
        ];
    }

    /** @return array{0: bool, 1: ?int} */
    private function pregnancyContext(User $user, array $sections, ?string $profileSavedOn, string $end): array
    {
        if ($user->gender !== 'female') {
            return [false, null];
        }

        $gateRow = DB::table('user_answers as ua')
            ->join('questions as q', 'q.id', '=', 'ua.question_id')
            ->leftJoin('question_options as qo', 'qo.id', '=', 'ua.option_id')
            ->where('ua.user_id', $user->id)
            ->whereNull('ua.ai_report_id')
            ->where('ua.answer_status', 'answered')
            ->where('q.code', 'GATE-PREG-01')
            ->whereIn('qo.option_no', [1, 2])
            ->orderByDesc('ua.answered_date')
            ->orderByDesc('ua.id')
            ->first(['ua.answered_date', 'qo.option_no']);

        $gateAnswer = $gateRow !== null
            ? ['date' => substr((string) $gateRow->answered_date, 0, 10), 'options' => [(int) $gateRow->option_no]]
            : null;
        $pregnant = PregnancyWeeks::isPregnant($gateAnswer, $sections, $profileSavedOn, $end);

        if (! $pregnant) {
            return [false, null];
        }

        $weeksRow = DB::table('user_answers as ua')
            ->join('questions as q', 'q.id', '=', 'ua.question_id')
            ->where('ua.user_id', $user->id)
            ->whereNull('ua.ai_report_id')
            ->where('ua.answer_status', 'answered')
            ->where('q.code', 'GATE-PREG-01B')
            ->orderByDesc('ua.answered_date')
            ->orderByDesc('ua.id')
            ->first(['ua.answered_date', 'ua.answer_value']);

        $gateWeeks = $weeksRow !== null && is_numeric($weeksRow->answer_value)
            ? ['date' => substr((string) $weeksRow->answered_date, 0, 10), 'value' => $weeksRow->answer_value]
            : null;

        return [true, PregnancyWeeks::current($gateWeeks, $sections, $profileSavedOn, $end)];
    }

    /** @return list<string> */
    private function pickedLabels(array $section, array $map): array
    {
        $labels = [];
        foreach ($map as $key => $label) {
            if (($section[$key]['status'] ?? null) === 'yes') {
                $labels[] = $label;
            }
        }

        return $labels;
    }

    /** @return list<array{key: string, detail: ?string}> */
    private function medicineDetails(array $medicines): array
    {
        $details = [];
        foreach (array_keys(HealthProfileSummary::MEDICINE_NAMES) as $key) {
            $item = $medicines[$key] ?? null;
            if (! is_array($item) || ($item['status'] ?? null) !== 'yes') {
                continue;
            }
            $detail = $item['detail'] ?? null;
            $details[] = [
                'key' => $key,
                'detail' => is_string($detail) && trim($detail) !== '' ? trim($detail) : null,
            ];
        }

        return $details;
    }

    /**
     * Weekly regular-medicine adherence from ACT-MED-01 (options 1–4 are informative; 5 is "I don't remember").
     *
     * @return array{taken_days: int, answered_days: int}|null
     */
    private function medicationAdherence(User $user, string $start, string $end): ?array
    {
        $rows = DB::table('user_answers as ua')
            ->join('questions as q', 'q.id', '=', 'ua.question_id')
            ->join('question_options as qo', 'qo.id', '=', 'ua.option_id')
            ->where('ua.user_id', $user->id)
            ->whereNull('ua.ai_report_id')
            ->where('ua.answer_status', 'answered')
            ->where('q.code', 'ACT-MED-01')
            ->whereIn('qo.option_no', [1, 2, 3, 4])
            ->whereDate('ua.answered_date', '>=', $start)
            ->whereDate('ua.answered_date', '<=', $end)
            ->orderBy('ua.answered_date')
            ->orderBy('ua.id')
            ->get(['ua.answered_date', 'qo.option_no']);

        if ($rows->isEmpty()) {
            return null;
        }

        $byDate = [];
        foreach ($rows as $row) {
            $byDate[substr((string) $row->answered_date, 0, 10)] = (int) $row->option_no;
        }

        $answeredDays = count($byDate);
        $takenDays = count(array_filter($byDate, fn (int $optNo) => $optNo === 1));

        return [
            'taken_days' => $takenDays,
            'answered_days' => $answeredDays,
        ];
    }

    /** @return list<array<string, mixed>> */
    private function recentWarnings(User $user, string $start, string $end): array
    {
        $rows = DB::table('user_answers as ua')
            ->join('questions as q', 'q.id', '=', 'ua.question_id')
            ->join('question_options as qo', 'qo.id', '=', 'ua.option_id')
            ->where('ua.user_id', $user->id)
            ->whereNull('ua.ai_report_id')
            ->where('ua.answer_status', 'answered')
            ->whereDate('ua.answered_date', '>=', $start)
            ->whereDate('ua.answered_date', '<=', $end)
            ->whereNotNull('qo.warning_level')
            ->orderByDesc('ua.answered_date')
            ->orderByDesc('ua.id')
            ->get([
                'ua.answered_date', 'q.code', 'q.config',
                'qo.option_no', 'qo.warning_level', 'qo.option_text_en', 'qo.option_text_mm',
            ]);

        $order = array_flip(config('check_in.level_order'));
        $seen = [];
        $warnings = [];

        foreach ($rows as $row) {
            $date = substr((string) $row->answered_date, 0, 10);
            $key = "{$row->code}#{$row->option_no}@{$date}";
            if (isset($seen[$key])) {
                continue;
            }
            $seen[$key] = count($warnings);

            $config = is_string($row->config) ? (json_decode($row->config, true) ?? []) : (is_array($row->config) ? $row->config : []);
            $sensitive = (bool) ($config['sensitive'] ?? false)
                || ($row->code === 'SIGN-SCREEN-01' && in_array((int) $row->option_no, $config['private'] ?? [], true));

            $opt = new \App\Models\QuestionOption([
                'option_no' => $row->option_no,
                'warning_level' => $row->warning_level,
                'option_text_en' => $row->option_text_en,
                'option_text_mm' => $row->option_text_mm,
            ]);

            $warnings[] = WarningFactory::make($row->code, $opt) + [
                'date' => $date,
                'sensitive' => $sensitive,
            ];
        }

        // Include dynamic numeric/drug/mood warnings from check-in dates in the window.
        $dailyRowsByDate = DB::table('user_answers as ua')
            ->where('ua.user_id', $user->id)
            ->whereNull('ua.ai_report_id')
            ->where('ua.answer_status', 'answered')
            ->whereDate('ua.answered_date', '>=', $start)
            ->whereDate('ua.answered_date', '<=', $end)
            ->get(['ua.question_id', 'ua.option_id', 'ua.answer_value', 'ua.answer_status', 'ua.answered_date'])
            ->groupBy(fn ($r) => substr((string) $r->answered_date, 0, 10));

        if ($dailyRowsByDate->isNotEmpty()) {
            $sensitiveByCode = Question::whereNotNull('code')
                ->get(['code', 'config'])
                ->mapWithKeys(fn ($q) => [$q->code => (bool) ($q->config['sensitive'] ?? false)])
                ->all();

            foreach ($dailyRowsByDate as $date => $dayRows) {
                $rawRows = $dayRows->map(fn ($r) => [
                    'question_id' => (int) $r->question_id,
                    'option_id' => $r->option_id === null ? null : (int) $r->option_id,
                    'answer_value' => $r->answer_value,
                    'answer_status' => (string) $r->answer_status,
                ])->values()->all();

                foreach ($this->numericWarnings->evaluate($user, $rawRows, (string) $date) as $w) {
                    $wKey = "{$w['code']}#{$w['option_no']}@{$date}";
                    $entry = $w + [
                        'date' => (string) $date,
                        'sensitive' => $sensitiveByCode[$w['code']] ?? false,
                    ];
                    if (isset($seen[$wKey])) {
                        $idx = $seen[$wKey];
                        $existingRank = $order[$warnings[$idx]['level']] ?? 99;
                        $newRank = $order[$w['level']] ?? 99;
                        if ($newRank < $existingRank) {
                            $warnings[$idx] = $entry;
                        }
                        continue;
                    }
                    $seen[$wKey] = count($warnings);
                    $warnings[] = $entry;
                }
            }
        }

        // Include Symptom Check v2 warnings in the window (properly scoped & masked).
        $v2Checks = SymptomCheck::where('user_id', $user->id)
            ->whereDate('checked_date', '>=', $start)
            ->whereDate('checked_date', '<=', $end)
            ->orderByDesc('checked_date')
            ->orderByDesc('id')
            ->get(['checked_date', 'sensitive', 'triage_result']);

        foreach ($v2Checks as $check) {
            $date = $check->checked_date?->toDateString() ?? substr((string) $check->checked_date, 0, 10);
            foreach ($check->triage_result['warnings'] ?? [] as $w) {
                if (! is_array($w) || empty($w['level'])) {
                    continue;
                }
                $signKey = (string) ($w['sign_code'] ?? (($w['code'] ?? 'SCV2').'#'.($w['option_no'] ?? 0)));
                $sKey = "{$signKey}@{$date}";
                if (isset($seen[$sKey])) {
                    continue;
                }
                $seen[$sKey] = true;
                $warnings[] = $w + [
                    'date' => $date,
                    'sensitive' => (bool) (($w['sensitive'] ?? false) || $check->sensitive),
                ];
            }
        }

        // Include deterministic red-flag warnings from legacy Symptom Tracker reports in the window.
        $symptomReports = AiReport::where('user_id', $user->id)
            ->whereDate('answered_date', '>=', $start)
            ->whereDate('answered_date', '<=', $end)
            ->orderByDesc('answered_date')
            ->get(['answered_date', 'ai_response']);

        foreach ($symptomReports as $report) {
            $date = substr((string) $report->answered_date, 0, 10);
            foreach ($report->ai_response['warnings'] ?? [] as $w) {
                if (! is_array($w) || empty($w['level'])) {
                    continue;
                }
                $qId = (int) ($w['question_id'] ?? 0);
                $optNo = (int) ($w['option_no'] ?? 0);
                $sKey = "SYMPTOM#{$qId}#{$optNo}@{$date}";
                if (isset($seen[$sKey])) {
                    continue;
                }
                $seen[$sKey] = true;
                $warnings[] = $w + [
                    'date' => $date,
                    'sensitive' => $qId >= 147,
                ];
            }
        }

        usort($warnings, fn ($a, $b) => [
            $order[$a['level']] ?? 99,
            strcmp((string) $b['date'], (string) $a['date']),
            $a['option_no'],
        ] <=> [
            $order[$b['level']] ?? 99,
            strcmp((string) $a['date'], (string) $b['date']),
            $b['option_no'],
        ]);

        return array_slice($warnings, 0, 20);
    }

    /** @return list<array<string, mixed>> */
    private function recentSymptomChecks(User $user, string $start, string $end): array
    {
        return SymptomCheck::where('user_id', $user->id)
            ->whereDate('checked_date', '>=', $start)
            ->whereDate('checked_date', '<=', $end)
            ->orderByDesc('checked_at')
            ->orderByDesc('id')
            ->limit(15)
            ->get()
            ->map(fn (SymptomCheck $check) => [
                'id' => $check->id,
                'date' => $check->checked_date?->toDateString() ?? substr((string) $check->checked_date, 0, 10),
                'title_en' => $check->title_en,
                'title_mm' => $check->title_mm,
                'urgency_level' => $check->urgency_level,
                'status' => $check->status,
                'sensitive' => (bool) $check->sensitive,
                'saw_doctor_at' => $check->saw_doctor_at?->toIso8601String(),
            ])
            ->values()
            ->all();
    }

    /** @return array{measurements: array<string, list<array<string, mixed>>>, mood: list<array<string, mixed>>} */
    private function measurementsAndMood(User $user, string $start, string $end, bool $includeMood = true): array
    {
        $codes = [
            'TREND-BP-01B', 'TREND-SUGAR-01R', 'TREND-SUGAR-01B',
            'TREND-SUGAR-02B', 'TREND-WEIGHT-01', 'TREND-WAIST-01',
        ];
        if ($includeMood) {
            $codes[] = 'MOOD-PHQ-01';
            $codes[] = 'MOOD-GAD-01';
        }

        $rows = DB::table('user_answers as ua')
            ->join('questions as q', 'q.id', '=', 'ua.question_id')
            ->leftJoin('question_options as qo', 'qo.id', '=', 'ua.option_id')
            ->where('ua.user_id', $user->id)
            ->whereNull('ua.ai_report_id')
            ->where('ua.answer_status', 'answered')
            ->whereIn('q.code', $codes)
            ->whereDate('ua.answered_date', '>=', $start)
            ->whereDate('ua.answered_date', '<=', $end)
            ->orderByDesc('ua.answered_date')
            ->orderByDesc('ua.id')
            ->get(['q.code', 'ua.answered_date', 'ua.answer_value', 'qo.option_no', 'qo.option_text_en', 'qo.option_text_mm']);

        $bpByDate = [];
        $sugarByDate = [];
        $sugarTimingByDate = [];
        $hba1cByDate = [];
        $weightByDate = [];
        $waistByDate = [];
        $moodByKey = [];

        foreach ($rows as $row) {
            $date = substr((string) $row->answered_date, 0, 10);
            $val = $row->answer_value !== null && is_numeric($row->answer_value) ? (float) $row->answer_value : null;

            switch ($row->code) {
                case 'TREND-BP-01B':
                    if ($row->option_no !== null && $val !== null) {
                        $bpByDate[$date][(int) $row->option_no] ??= $val;
                    }
                    break;
                case 'TREND-SUGAR-01B':
                    if ($row->option_text_en !== null) {
                        $sugarTimingByDate[$date] ??= [
                            'en' => $row->option_text_en,
                            'mm' => $row->option_text_mm ?: $row->option_text_en,
                        ];
                    }
                    break;
                case 'TREND-SUGAR-01R':
                    if ($val !== null) {
                        $sugarByDate[$date] ??= round($val, 1);
                    }
                    break;
                case 'TREND-SUGAR-02B':
                    if ($val !== null) {
                        $hba1cByDate[$date] ??= round($val, 1);
                    }
                    break;
                case 'TREND-WEIGHT-01':
                    if ($val !== null) {
                        $weightByDate[$date] ??= round($val, 1);
                    }
                    break;
                case 'TREND-WAIST-01':
                    if ($val !== null) {
                        $waistByDate[$date] ??= round($val, 1);
                    }
                    break;
                case 'MOOD-PHQ-01':
                case 'MOOD-GAD-01':
                    if ($row->option_no !== null && $row->answer_value !== null) {
                        $moodByKey["{$row->code}@{$date}"] ??= ['code' => $row->code, 'date' => $date, 'items' => []];
                        $moodByKey["{$row->code}@{$date}"]['items'][(string) $row->answer_value] ??= (int) $row->option_no;
                    }
                    break;
            }
        }

        $bp = [];
        krsort($bpByDate);
        foreach ($bpByDate as $date => $r) {
            if (! isset($r[1], $r[2])) {
                continue;
            }
            $sysList = isset($r[3], $r[4]) ? [$r[1], $r[3]] : [$r[1]];
            $diaList = isset($r[3], $r[4]) ? [$r[2], $r[4]] : [$r[2]];
            $bp[] = [
                'date' => $date,
                'systolic' => (int) round(array_sum($sysList) / count($sysList)),
                'diastolic' => (int) round(array_sum($diaList) / count($diaList)),
            ];
        }

        $sugar = [];
        krsort($sugarByDate);
        foreach ($sugarByDate as $date => $mgDl) {
            $sugar[] = [
                'date' => $date,
                'mg_dl' => $mgDl,
                'timing_en' => $sugarTimingByDate[$date]['en'] ?? null,
                'timing_mm' => $sugarTimingByDate[$date]['mm'] ?? null,
            ];
        }

        krsort($hba1cByDate);
        krsort($weightByDate);
        krsort($waistByDate);

        $moodMeta = [
            'MOOD-PHQ-01' => ['en' => 'Low mood screen (PHQ-2)', 'mm' => 'စိတ်ဓာတ်ကျခြင်း စစ်ဆေးမှု (PHQ-2)'],
            'MOOD-GAD-01' => ['en' => 'Anxiety screen (GAD-2)', 'mm' => 'စိုးရိမ်ပူပန်ခြင်း စစ်ဆေးမှု (GAD-2)'],
        ];
        $mood = [];
        foreach ($moodByKey as $entry) {
            if (count($entry['items']) < 2) {
                continue;
            }
            $score = array_sum(array_map(fn ($no) => max(0, (int) $no - 1), $entry['items']));
            $meta = $moodMeta[$entry['code']];
            $mood[] = [
                'code' => $entry['code'],
                'label_en' => $meta['en'],
                'label_mm' => $meta['mm'],
                'date' => $entry['date'],
                'score' => $score,
                'max' => 6,
                'elevated' => $score >= 3,
                'sensitive' => true,
            ];
        }
        usort($mood, fn ($a, $b) => strcmp($b['date'], $a['date']) ?: strcmp($a['code'], $b['code']));

        return [
            'measurements' => [
                'bp' => array_slice($bp, 0, 10),
                'sugar' => array_slice($sugar, 0, 10),
                'hba1c' => array_slice(array_map(fn ($d, $v) => ['date' => $d, 'percent' => $v], array_keys($hba1cByDate), $hba1cByDate), 0, 5),
                'weight' => array_slice(array_map(fn ($d, $v) => ['date' => $d, 'kg' => $v], array_keys($weightByDate), $weightByDate), 0, 10),
                'waist' => array_slice(array_map(fn ($d, $v) => ['date' => $d, 'cm' => $v], array_keys($waistByDate), $waistByDate), 0, 10),
            ],
            'mood' => array_slice($mood, 0, 6),
        ];
    }

    /** @return array{watch: list<array<string, mixed>>, helping: list<array<string, mixed>>} */
    private function habitHighlights(User $user, string $end): array
    {
        $summaries = $this->buildUp->summaries($user, $end);
        $grouped = ['watch' => [], 'helping' => []];

        foreach ($summaries as $organ) {
            if ($organ['removed'] || ($organ['watch'] === 0 && $organ['helping'] === 0)) {
                continue;
            }
            $detail = $this->buildUp->detail($user, $organ['organ_id'], $end);
            if (! $detail) {
                continue;
            }
            foreach (['watch', 'helping'] as $bucket) {
                foreach ($detail[$bucket] ?? [] as $line) {
                    $code = $line['code'];
                    if (! isset($grouped[$bucket][$code])) {
                        $countEn = $line['period'] === 'day'
                            ? "{$line['days']} of {$line['answered']} days"
                            : ($line['answer_en'] ?? '');
                        $countMm = $line['period'] === 'day'
                            ? "ဖြေဆိုသည့် {$line['answered']} ရက်တွင် {$line['days']} ရက်"
                            : ($line['answer_mm'] ?? '');
                        $item = [
                            'code' => $code,
                            'title_en' => $line['title_en'],
                            'title_mm' => $line['title_mm'],
                            'effect' => $line['effect'],
                            'sensitive' => (bool) $line['sensitive'],
                            'count_text_en' => $countEn,
                            'count_text_mm' => $countMm,
                            'organs' => [],
                        ];
                        if ($bucket === 'watch' && ($line['period'] ?? null) === 'day') {
                            $item['recent_7_days'] = $line['recent_7_days'];
                            $item['recent_7_answered'] = $line['recent_7_answered'];
                            $item['improving'] = $line['improving'];
                        }
                        $grouped[$bucket][$code] = $item;
                    }
                    if (! in_array($detail['name'], $grouped[$bucket][$code]['organs'], true)) {
                        $grouped[$bucket][$code]['organs'][] = $detail['name'];
                    }
                }
            }
        }

        return [
            'watch' => array_values($grouped['watch']),
            'helping' => array_values($grouped['helping']),
        ];
    }

    private function safeProfile(User $user): mixed
    {
        try {
            return $this->profiles->get($user);
        } catch (\Throwable $e) {
            Log::warning('clinic summary: profile skipped', ['user_id' => $user->id, 'error' => get_class($e)]);

            return null;
        }
    }
}
