<?php

namespace App\Services;

use App\Models\AiReport;
use App\Models\HealthReport;
use App\Models\OpenSign;
use App\Models\Question;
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

        return [
            'days' => $days,
            'start_date' => $start,
            'end_date' => $end,
            'check_in_days' => $this->checkInDays($user, $start, $end),
            'profile' => $this->patientBackground($user, $today, $end),
            'open_signs' => $this->openSigns($user),
            'recent_warnings' => $this->recentWarnings($user, $start, $end),
            ...$this->measurementsAndMood($user, $start, $end),
            'habits' => $this->habitHighlights($user, $end),
        ];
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
            'allergies' => $this->pickedLabels($sections['allergies'] ?? [], HealthProfileSummary::ALLERGY_NAMES),
            'removed_organs' => $profile ? $this->profiles->removedScoredOrgans($profile, (string) $user->gender) : [],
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

    /** @return list<array<string, mixed>> */
    private function openSigns(User $user): array
    {
        $signs = OpenSign::where('user_id', $user->id)
            ->whereIn('status', [OpenSign::STATUS_ACTIVE, OpenSign::STATUS_FEVER_WATCH])
            ->orderBy('opened_on')
            ->orderBy('id')
            ->get();

        if ($signs->isEmpty()) {
            return [];
        }

        $sweep = Question::with('options')->where('code', config('check_in.sweep_code'))->first();
        $privateNos = $sweep?->config['private'] ?? [];
        $sweepOptions = $sweep?->options->keyBy('option_no') ?? collect();

        return $signs->map(function (OpenSign $sign) use ($sweepOptions, $privateNos) {
            $labelEn = $sign->sign_code;
            $labelMm = $sign->sign_code;
            $sensitive = false;

            if ($sign->sign_code === config('check_in.open_signs.fever_code')) {
                $labelEn = 'Fever watch (active or recent fever)';
                $labelMm = 'အဖျား စောင့်ကြည့်မှု (လက်ရှိ သို့မဟုတ် မကြာသေးမီက အဖျား)';
            } elseif (preg_match('/^SIGN-SCREEN-01#(\d+)$/', (string) $sign->sign_code, $m)) {
                $no = (int) $m[1];
                $opt = $sweepOptions->get($no);
                $labelEn = $opt?->option_text_en ?? $sign->sign_code;
                $labelMm = $opt?->option_text_mm ?: $labelEn;
                $sensitive = in_array($no, $privateNos, true);
            } else {
                $resolved = $this->openSigns->signText($sign);
                $labelEn = $resolved['en'];
                $labelMm = $resolved['mm'] ?: $labelEn;
                $sensitive = (bool) ($resolved['sensitive'] ?? false);
            }

            return [
                'id' => $sign->id,
                'sign_code' => $sign->sign_code,
                'status' => $sign->status,
                'opened_on' => $sign->opened_on->toDateString(),
                'label_en' => $labelEn,
                'label_mm' => $labelMm,
                'sensitive' => $sensitive,
            ];
        })->values()->all();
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
            $seen[$key] = true;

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
                    if (isset($seen[$wKey])) {
                        continue;
                    }
                    $seen[$wKey] = true;
                    $warnings[] = $w + [
                        'date' => (string) $date,
                        'sensitive' => $sensitiveByCode[$w['code']] ?? false,
                    ];
                }
            }
        }

        // Include deterministic red-flag warnings from Symptom Tracker reports in the window.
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

    /** @return array{measurements: array<string, list<array<string, mixed>>>, mood: list<array<string, mixed>>} */
    private function measurementsAndMood(User $user, string $start, string $end): array
    {
        $codes = [
            'TREND-BP-01B', 'TREND-SUGAR-01R', 'TREND-SUGAR-01B',
            'TREND-SUGAR-02B', 'TREND-WEIGHT-01', 'TREND-WAIST-01',
            'MOOD-PHQ-01', 'MOOD-GAD-01',
        ];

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
                        $grouped[$bucket][$code] = [
                            'code' => $code,
                            'title_en' => $line['title_en'],
                            'title_mm' => $line['title_mm'],
                            'effect' => $line['effect'],
                            'sensitive' => (bool) $line['sensitive'],
                            'count_text_en' => $countEn,
                            'count_text_mm' => $countMm,
                            'organs' => [],
                        ];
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
