<?php

namespace App\Services;

use App\Models\Organ;
use App\Models\Question;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Counts, from the user's own check-in answers and the bank's organ links, which habits
 * are building up on which organ (spec 2026-12-07 §8). Read-only, rules only, no AI.
 *
 * A missing, skipped or "Not sure" answer never counts either way.
 */
class HabitBuildUpService
{
    private const WINDOW_DAYS = 30;

    private const MIN_DAYS = 3;

    private const COUNTED = ['strong', 'moderate'];

    private const PREGNANCY_GATE = 'GATE-PREG-01';

    private const PREGNANCY_WEEKS = 'GATE-PREG-01B';

    public function __construct(
        private HabitLinks $links,
        private HealthProfileService $profiles,
    ) {
    }

    /** @return list<array{organ_id:int, name:string, removed:bool, watch:int, helping:int, enough:bool}> */
    public function summaries(User $user, string $today): array
    {
        $analysis = $this->analyse($user, $today);

        return $this->organsOf($user)->map(function (Organ $organ) use ($analysis) {
            $removed = in_array($organ->name, $analysis['removed'], true);
            $lines = $removed ? [] : ($analysis['lines'][$organ->name] ?? []);
            $counted = collect($lines)->filter(fn ($line) => in_array($line['strength'], self::COUNTED, true));

            return [
                'organ_id' => $organ->id,
                'name' => $organ->name,
                'removed' => $removed,
                'watch' => $counted->where('effect', 'harms')->unique('code')->count(),
                'helping' => $counted->where('effect', 'helps')->unique('code')->count(),
                'enough' => ! $removed && ($analysis['enough'][$organ->name] ?? false),
            ];
        })->values()->all();
    }

    /** One organ's habit lines, or null when the organ is not one of the user's. */
    public function detail(User $user, int $organId, string $today): ?array
    {
        $organ = $this->organsOf($user)->firstWhere('id', $organId);
        if (! $organ) {
            return null;
        }
        $analysis = $this->analyse($user, $today);
        $removed = in_array($organ->name, $analysis['removed'], true);
        $lines = collect($removed ? [] : ($analysis['lines'][$organ->name] ?? []))
            ->sortBy([
                fn ($a, $b) => array_search($a['strength'], self::COUNTED) <=> array_search($b['strength'], self::COUNTED),
                fn ($a, $b) => ($b['days'] ?? 0) <=> ($a['days'] ?? 0),
            ]);
        [$strong, $weak] = $lines->partition(fn ($line) => in_array($line['strength'], self::COUNTED, true));

        return [
            'organ_id' => $organ->id,
            'name' => $organ->name,
            'removed' => $removed,
            'enough' => ! $removed && ($analysis['enough'][$organ->name] ?? false),
            'watch' => $strong->where('effect', 'harms')->values()->all(),
            'helping' => $strong->where('effect', 'helps')->values()->all(),
            'weak' => $weak->values()->all(),
            'not_enough' => $removed ? [] : array_values($analysis['not_enough'][$organ->name] ?? []),
        ];
    }

    /**
     * Which organs the answers given on $date touched (strong and moderate links only).
     *
     * @return list<array{code:string, title_en:string, title_mm:string, effect:string, sensitive:bool, organs:list<string>}>
     */
    public function todayEffects(User $user, string $date): array
    {
        $context = $this->context($user, $date);
        $visible = array_diff($this->organsOf($user)->pluck('name')->all(), $context['removed']);
        $effects = [];

        foreach ($context['entries'] as $code => $entry) {
            $answer = $context['answers'][$code][$date] ?? null;
            if (! $answer) {
                continue;
            }
            foreach ($entry['links'] as $link) {
                if (! in_array($link['organ'], $visible, true) || ! in_array($link['strength'], self::COUNTED, true)
                    || ! $this->applies($link, $context['pregnant'], $context['pregnancy_weeks']) || ! $this->matches($link, $answer)) {
                    continue;
                }
                $key = $code.'|'.$link['effect'];
                $effects[$key] ??= [
                    'code' => $code, 'title_en' => $entry['title_en'], 'title_mm' => $entry['title_mm'],
                    'effect' => $link['effect'], 'sensitive' => $context['meta'][$code]['sensitive'], 'organs' => [],
                ];
                $effects[$key]['organs'][] = $link['organ'];
            }
        }

        return array_values($effects);
    }

    /**
     * Unique habit codes currently showing up as harms for the user's non-removed organs,
     * with counted ("watch") habits ordered before weak ones.
     *
     * @return list<string>
     */
    public function watchHabitCodes(User $user, string $today): array
    {
        $analysis = $this->analyse($user, $today);
        $strong = [];
        $weak = [];

        foreach ($this->organsOf($user) as $organ) {
            if (in_array($organ->name, $analysis['removed'], true)) {
                continue;
            }
            foreach ($analysis['lines'][$organ->name] ?? [] as $line) {
                if (($line['effect'] ?? null) !== 'harms') {
                    continue;
                }
                $code = (string) $line['code'];
                if (in_array($line['strength'] ?? null, self::COUNTED, true)) {
                    $strong[$code] = true;
                } else {
                    $weak[$code] = true;
                }
            }
        }

        return array_values(array_unique([...array_keys($strong), ...array_keys($weak)]));
    }

    /** @return array{lines: array, enough: array, not_enough: array, removed: list<string>} keyed by organ name */
    private function analyse(User $user, string $today): array
    {
        $context = $this->context($user, $today);
        $todayCarbon = CarbonImmutable::parse($today);
        $windowStart = $todayCarbon->subDays(self::WINDOW_DAYS - 1)->toDateString();
        $recent7Start = $todayCarbon->subDays(6)->toDateString();
        $lines = $harmsKnown = $notEnough = [];

        foreach ($context['entries'] as $code => $entry) {
            $links = array_filter($entry['links'], fn ($link) => $this->applies($link, $context['pregnant'], $context['pregnancy_weeks']));
            $answers = $context['answers'][$code] ?? [];

            [$known, $found] = $entry['period'] === 'day'
                ? $this->dayLines($entry, $links, array_filter($answers, fn ($date) => $date >= $windowStart, ARRAY_FILTER_USE_KEY), $recent7Start)
                : $this->periodLines($entry, $links, $answers, $context['meta'][$code], $today);

            if (! $known && $code === 'GATE-TOB-01' && $context['profile_smoker']) {
                [$known, $found] = [true, array_map(fn ($link) => [$link, [
                    'period' => 'period', 'answer_en' => 'From your health profile',
                    'answer_mm' => 'သင့်ကျန်းမာရေး မှတ်တမ်းအရ', 'answered_on' => null,
                ]], $links)];
            }

            $known = $known || $this->ruledOut($entry, $context['answers']) || ($context['exempt'][$code] ?? false);

            foreach ($links as $link) {
                if ($link['effect'] === 'harms' && in_array($link['strength'], self::COUNTED, true)) {
                    $harmsKnown[$link['organ']][$code] = $known;
                }
                if (! $known) {
                    $notEnough[$link['organ']][$code] = [
                        'code' => $code, 'title_en' => $entry['title_en'], 'title_mm' => $entry['title_mm'],
                        'sensitive' => $context['meta'][$code]['sensitive'],
                    ];
                }
            }
            foreach ($found as [$link, $counts]) {
                $lines[$link['organ']][] = [
                    'code' => $code, 'title_en' => $entry['title_en'], 'title_mm' => $entry['title_mm'],
                    'effect' => $link['effect'], 'strength' => $link['strength'], 'sensitive' => $context['meta'][$code]['sensitive'],
                    'reason_en' => $link['reason_en'], 'reason_mm' => $link['reason_mm'],
                ] + $counts;
            }
        }

        return ['lines' => $lines, 'enough' => $this->enough($harmsKnown, $lines), 'not_enough' => $notEnough, 'removed' => $context['removed']];
    }

    /**
     * Whether an organ may be described at all as "habits to watch: N", including N = 0.
     * Zero needs every counted harm habit of the organ to be known, so a missing answer
     * never reads as clear. An organ with no counted harm habit can therefore never be.
     */
    private function enough(array $harmsKnown, array $lines): array
    {
        $enough = [];
        foreach ($harmsKnown as $organ => $codes) {
            $enough[$organ] = ! in_array(false, $codes, true);
        }
        foreach ($lines as $organ => $organLines) {
            foreach ($organLines as $line) {
                if ($line['effect'] === 'harms' && in_array($line['strength'], self::COUNTED, true)) {
                    $enough[$organ] = true;
                }
            }
        }

        return $enough;
    }

    /** A recent gate answer such as "I never drink" answers the habit question it switches off. */
    private function ruledOut(array $entry, array $answers): bool
    {
        $rule = $entry['ruled_out_by'] ?? null;
        $gate = $rule ? ($answers[$rule['code']] ?? []) : [];
        if ($gate === []) {
            return false;
        }
        krsort($gate);

        return array_intersect($rule['options'], reset($gate)['options']) !== [];
    }

    /**
     * Questions about one day: a habit counts on more than half of at least three answered
     * days, or on any day for the habits with no safe amount.
     *
     * @return array{0: bool, 1: list<array{0: array, 1: array}>} whether there is enough to say anything, and the counting links
     */
    private function dayLines(array $entry, array $links, array $answers, string $recent7Start): array
    {
        $answered = count($answers);
        $recent7Answers = array_filter($answers, fn ($date) => $date >= $recent7Start, ARRAY_FILTER_USE_KEY);
        $recent7Answered = count($recent7Answers);
        $found = [];
        foreach ($links as $link) {
            $days = count(array_filter($answers, fn ($answer) => $this->matches($link, $answer)));
            $recent7Days = count(array_filter($recent7Answers, fn ($answer) => $this->matches($link, $answer)));
            $counts = $entry['rule'] === 'any'
                ? $days >= 1
                : $answered >= self::MIN_DAYS && $days * 2 > $answered;
            if ($counts) {
                $found[] = [$link, [
                    'period' => 'day',
                    'days' => $days,
                    'answered' => $answered,
                    'recent_7_days' => $recent7Days,
                    'recent_7_answered' => $recent7Answered,
                    'improving' => ($link['effect'] === 'harms' && $days >= 1 && $recent7Days === 0),
                ]];
            }
        }

        return [$answered >= self::MIN_DAYS || $found !== [], $found];
    }

    /** Questions about a longer period: the latest answer that is recent enough decides. */
    private function periodLines(array $entry, array $links, array $answers, array $meta, string $today): array
    {
        $maxAge = array_key_exists('max_age_days', $entry)
            ? $entry['max_age_days']
            : max($meta['cadence'], self::WINDOW_DAYS);
        if ($maxAge !== null) {
            $oldest = CarbonImmutable::parse($today)->subDays($maxAge - 1)->toDateString();
            $answers = array_filter($answers, fn ($date) => $date >= $oldest, ARRAY_FILTER_USE_KEY);
        }
        if ($answers === []) {
            return [false, []];
        }
        krsort($answers);
        $date = array_key_first($answers);
        $answer = $answers[$date];

        $found = [];
        foreach ($links as $link) {
            if ($this->matches($link, $answer)) {
                $found[] = [$link, ['period' => 'period', 'answered_on' => $date] + $this->answerText($answer, $meta['unit'])];
            }
        }

        return [true, $found];
    }

    /** @return array{answer_en: string, answer_mm: string} */
    private function answerText(array $answer, ?string $unit): array
    {
        if ($answer['value'] === null) {
            return ['answer_en' => implode(', ', $answer['text_en']), 'answer_mm' => implode('၊ ', $answer['text_mm'])];
        }
        if ($unit === 'days') {
            return [
                'answer_en' => "{$answer['value']} of the last 7 days",
                'answer_mm' => "ပြီးခဲ့တဲ့ ၇ ရက်အတွင်း {$answer['value']} ရက်",
            ];
        }
        $text = trim($answer['value'].' '.$unit);

        return ['answer_en' => $text, 'answer_mm' => $text];
    }

    private function matches(array $link, array $answer): bool
    {
        if (! empty($link['value'])) {
            if ($answer['value'] === null) {
                return false;
            }
            $value = (float) $answer['value'];

            return $value >= ($link['value']['min'] ?? -INF) && $value <= ($link['value']['max'] ?? INF);
        }

        return array_intersect($link['options'], $answer['options']) !== [];
    }

    private function applies(array $link, bool $pregnant, ?int $pregnancyWeeks = null): bool
    {
        return match ($link['condition'] ?? null) {
            null => true,
            'pregnant' => $pregnant,
            'pregnant_20w' => $pregnant && ($pregnancyWeeks === null || $pregnancyWeeks >= 20),
            'pregnant_28w' => $pregnant && $pregnancyWeeks !== null && $pregnancyWeeks >= 28,
            default => false,
        };
    }

    /** Everything both views need: the entries in use, the user's informative answers and profile facts. */
    private function context(User $user, string $today): array
    {
        $all = $this->links->entries();
        $questions = Question::whereIn('code', array_keys($all))->get(['code', 'is_active', 'config'])->keyBy('code');

        $entries = array_filter($all, function ($entry, $code) use ($questions) {
            $stoodInFor = $entry['only_while_inactive'] ?? null;

            return $stoodInFor === null
                ? (bool) $questions->get($code)?->is_active
                : $questions->has($code) && ! $questions->get($stoodInFor)?->is_active;
        }, ARRAY_FILTER_USE_BOTH);

        $meta = [];
        foreach ($entries as $code => $entry) {
            $config = $questions->get($code)->config ?? [];
            $meta[$code] = [
                'cadence' => (int) ($config['cadence_days'] ?? 1),
                'unit' => $config['number']['unit'] ?? null,
                // Hidden behind a neutral label while the shared-phone privacy mask is on.
                'sensitive' => (bool) ($config['sensitive'] ?? false),
            ];
        }

        [$answers, $exempt] = $this->answers($user, $today, $entries);
        $profile = $this->profile($user);
        $gender = (string) $user->gender;
        $pregnant = $this->pregnant($answers, $profile, $today);

        return [
            'entries' => $entries,
            'meta' => $meta,
            'answers' => $answers,
            'exempt' => $exempt,
            'pregnant' => $pregnant,
            'pregnancy_weeks' => $pregnant ? $this->pregnancyWeeks($answers, $profile, $today) : null,
            'profile_smoker' => ($profile?->sections['lifestyle']['smoking']['status'] ?? null) === 'current',
            'removed' => $profile ? $this->profiles->removedScoredOrgans($profile, $gender) : [],
        ];
    }

    /**
     * code => date => the informative answer of that day, plus codes whose latest recent answer
     * marked an exemption option (such as full dentures on toothbrushing). "Unknown" rows and
     * "I don't know" options are left out of scored answers, so they are not counted as answered days.
     *
     * @return array{0: array, 1: array<string, bool>}
     */
    private function answers(User $user, string $today, array $entries): array
    {
        $unbounded = [self::PREGNANCY_GATE, self::PREGNANCY_WEEKS, ...array_keys(array_filter($entries, fn ($e) => isset($e['only_while_inactive'])))];
        $from = CarbonImmutable::parse($today)->subDays(90)->toDateString();
        $windowStart = CarbonImmutable::parse($today)->subDays(self::WINDOW_DAYS - 1)->toDateString();

        $gates = array_column(array_column($entries, 'ruled_out_by'), 'code');

        $rows = DB::table('user_answers as ua')
            ->join('questions as q', 'q.id', '=', 'ua.question_id')
            ->leftJoin('question_options as qo', 'qo.id', '=', 'ua.option_id')
            ->where('ua.user_id', $user->id)
            ->whereNull('ua.ai_report_id')
            ->where('ua.answer_status', 'answered')
            ->whereIn('q.code', [...array_keys($entries), self::PREGNANCY_GATE, self::PREGNANCY_WEEKS, ...$gates])
            ->whereDate('ua.answered_date', '<=', $today)
            ->where(fn ($query) => $query->whereDate('ua.answered_date', '>=', $from)->orWhereIn('q.code', $unbounded))
            ->orderBy('ua.id')
            ->get(['q.code', 'ua.answered_date', 'ua.answer_value', 'qo.option_no', 'qo.option_text_en', 'qo.option_text_mm']);

        $answers = [];
        $exemptByDate = [];
        foreach ($rows as $row) {
            $number = $row->option_no === null ? null : (int) $row->option_no;
            $date = substr($row->answered_date, 0, 10);
            $notApplicable = $entries[$row->code]['not_applicable'] ?? [];
            if ($number !== null && $date >= $windowStart && $notApplicable !== []) {
                $exemptByDate[$row->code][$date] = in_array($number, $notApplicable, true);
            }
            if ($number !== null && in_array($number, $entries[$row->code]['no_info'] ?? [], true)) {
                continue;
            }
            if ($number === null && $row->answer_value === null) {
                continue;
            }
            $answers[$row->code][$date] ??= ['options' => [], 'value' => null, 'row_values' => [], 'text_en' => [], 'text_mm' => []];
            if ($row->answer_value !== null) {
                if ($number !== null) {
                    $answers[$row->code][$date]['row_values'][$number] = (float) $row->answer_value;
                    $answers[$row->code][$date]['value'] = (string) array_sum($answers[$row->code][$date]['row_values']);
                } else {
                    $answers[$row->code][$date]['value'] = $row->answer_value;
                }
            }
            if ($number !== null && ($row->answer_value === null || (float) $row->answer_value > 0)) {
                $answers[$row->code][$date]['options'][] = $number;
                $answers[$row->code][$date]['text_en'][] = $row->option_text_en;
                $answers[$row->code][$date]['text_mm'][] = $row->option_text_mm ?? $row->option_text_en;
            }
        }

        $exempt = [];
        foreach ($exemptByDate as $code => $byDate) {
            krsort($byDate);
            if (reset($byDate) === true) {
                $exempt[$code] = true;
            }
        }

        return [$answers, $exempt];
    }

    /** Decide pregnancy from the newest between GATE-PREG-01 and the health profile (42w expiry). */
    private function pregnant(array $answers, mixed $profile, string $today): bool
    {
        // "Not sure" (option 3) is no answer: it must not override the profile.
        $gate = array_filter($answers[self::PREGNANCY_GATE] ?? [], fn ($answer) => array_intersect([1, 2], $answer['options']) !== []);
        $gateAnswer = null;
        if ($gate !== []) {
            krsort($gate);
            $date = array_key_first($gate);
            $gateAnswer = ['date' => $date, 'options' => $gate[$date]['options']];
        }

        return PregnancyWeeks::isPregnant(
            $gateAnswer,
            $profile?->sections ?? [],
            $profile?->section_dates['sex_health'] ?? null,
            $today,
        );
    }

    private function pregnancyWeeks(array $answers, mixed $profile, string $today): ?int
    {
        $weeksAnswers = $answers[self::PREGNANCY_WEEKS] ?? [];
        $gate = null;
        if ($weeksAnswers !== []) {
            krsort($weeksAnswers);
            $date = array_key_first($weeksAnswers);
            $gate = ['date' => $date, 'value' => $weeksAnswers[$date]['value']];
        }

        return PregnancyWeeks::current($gate, $profile?->sections ?? [], $profile?->section_dates['sex_health'] ?? null, $today);
    }

    /** The health profile is optional: if it cannot be read, the counts go on without it. */
    private function profile(User $user): mixed
    {
        try {
            return $this->profiles->get($user);
        } catch (\Throwable $e) {
            Log::warning('habit build-up: profile skipped', ['user_id' => $user->id, 'error' => get_class($e)]);

            return null;
        }
    }

    /** @return Collection<int, Organ> */
    private function organsOf(User $user): Collection
    {
        $genders = match ($user->gender) {
            'male' => ['common', 'male'],
            'female' => ['common', 'female'],
            default => ['common'],
        };

        return Organ::whereIn('gender', $genders)->orderBy('id')->get(['id', 'name']);
    }
}
