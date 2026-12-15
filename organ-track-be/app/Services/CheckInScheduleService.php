<?php

namespace App\Services;

use App\Exceptions\CheckInNotSeeded;
use App\Models\Question;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Builds the day's check-in as a due list (spec §5.2): gates, the daily core,
 * the mood pair, then the most overdue of everything else, up to a card cap.
 * The warning-signs screen sits outside the cap and is never dropped.
 */
class CheckInScheduleService
{
    private HealthProfileService $profiles;

    public function __construct(private OpenSignService $openSigns, ?HealthProfileService $profiles = null)
    {
        $this->profiles = $profiles ?? app(HealthProfileService::class);
    }

    public function planFor(User $user, CarbonImmutable $today): CheckInPlan
    {
        $today = $today->startOfDay();

        $questions = Question::with(['options' => fn ($q) => $q->where('is_active', true)->orderBy('option_no')])
            ->whereNotNull('code')
            ->where('is_active', true)
            ->forGender($user->gender)
            ->get()
            ->keyBy('code');

        $sweepCode = config('check_in.sweep_code');
        $sweep = $questions->get($sweepCode)
            ?? throw new CheckInNotSeeded($sweepCode);

        $latest = $this->latestAnswers($user, $questions->pluck('id', 'code'));
        $facts = $this->profileFacts($user, $latest, $today);
        if ($facts['has_diabetes'] && empty($latest['GATE-DIAB-01']['options'])) {
            $latest['GATE-DIAB-01'] = ['date' => $today->toDateString(), 'options' => [1], 'value' => null];
        }

        $pregnant = $facts['pregnant'];

        $isEligible = function (Question $q) use ($latest, $pregnant, $facts) {
            if ($pregnant && ! empty($q->config['exclude_if_pregnant'])) {
                return false;
            }
            // Late-pregnancy questions (ACT-SLEEP-04): only with a known week at or past the limit,
            // from the check-in answer or the profile's due date. Unknown weeks never ask.
            if (isset($q->config['min_pregnancy_weeks'])) {
                return $pregnant && $facts['pregnancy_weeks'] !== null
                    && $facts['pregnancy_weeks'] >= (int) $q->config['min_pregnancy_weeks'];
            }
            if ($q->code === 'TREND-SUGAR-02' && $facts['recent_hba1c']) {
                return false;
            }

            return $this->eligible($q->config['eligible_if'] ?? [], $latest);
        };
        $isDue = fn (Question $q) => $this->daysSince($latest[$q->code]['date'] ?? null, $today) >= $this->effectiveCadence($q, $latest);

        $gateCodes = config('check_in.gate_order');
        $coreCodes = config('check_in.core');
        $moodCodes = config('check_in.mood');
        $special = array_merge($gateCodes, $coreCodes, $moodCodes, [$sweepCode]);

        $picked = collect();

        // 1. Gates not yet answered or old enough to ask again, a few a day.
        foreach ($gateCodes as $code) {
            $q = $questions->get($code);
            if ($q && $isEligible($q) && $isDue($q) && $picked->count() < config('check_in.gates_per_day')) {
                $picked->push($q);
            }
        }

        // 2. The daily core.
        foreach ($coreCodes as $code) {
            $q = $questions->get($code);
            if ($q && $isEligible($q) && $isDue($q)) {
                $picked->push($q);
            }
        }

        // 3. The mood pair, together, when either is due.
        $mood = collect($moodCodes)->map(fn ($c) => $questions->get($c))->filter()->filter($isEligible)->values();
        if ($mood->isNotEmpty() && $mood->contains($isDue)) {
            $picked = $picked->concat($mood);
        }

        // 4. Everything else that is due, most overdue first.
        $others = $questions
            ->reject(fn (Question $q) => in_array($q->code, $special, true) || ! empty($q->config['follow_up_only']))
            ->filter($isEligible)
            ->filter($isDue)
            ->sortBy([
                fn (Question $a, Question $b) => $this->overdue($b, $latest, $today) <=> $this->overdue($a, $latest, $today),
                fn (Question $a, Question $b) => $this->priorityRank($a) <=> $this->priorityRank($b),
                fn (Question $a, Question $b) => strcmp($a->code, $b->code),
            ]);

        $cards = $picked->concat($others)->take((int) config('check_in.max_cards'))->values();

        // Open signs come first and never count toward the cap.
        $due = $this->openSigns->dueFor($user, $today);
        if ($due['fever']) {
            $fever = collect(config('check_in.open_signs.fever_questions'))->map(fn ($code) => $questions->get($code))->filter();
            if ($fever->count() < count(config('check_in.open_signs.fever_questions'))) {
                Log::warning('check-in: a fever watch is open but the fever questions are not seeded or are switched off. Run: php artisan db:seed --class=CheckInQuestionSeeder');
            }
            $cards = $fever->concat($cards)->values();
        }

        foreach ($cards as $card) {
            $card->setRelation('options', $this->visibleOptions($card, $user, $latest));
        }

        $followUpCards = $this->collectFollowUpCards($questions, $cards, $sweep, $isEligible, $facts);
        foreach ($followUpCards as $card) {
            $card->setRelation('options', $this->visibleOptions($card, $user, $latest));
        }

        $sweep->setRelation('options', $this->emergencyAreasFirst($sweep, $this->visibleOptions($sweep, $user, $latest)));

        $sweepDue = $this->daysSince($latest[$sweepCode]['date'] ?? null, $today) >= (int) config('check_in.sweep_cadence_days');

        return new CheckInPlan($sweepDue, $sweep, $cards, $pregnant, $due['signs'], $followUpCards, [
            'pregnant' => $pregnant,
            'heart_failure' => $facts['heart_failure'],
            'previous_weight_kg' => $facts['previous_weight_kg'],
            'bp_standing_risk' => $facts['bp_standing_risk'],
            'pregnancy_weeks' => $facts['pregnancy_weeks'],
        ]);
    }

    /**
     * Reconstruct today's already-submitted cards and UI entries for same-day editing.
     *
     * @return array{questions: Collection<int, Question>, follow_up_cards: Collection<int, Question>, entries: array<string, array<string, mixed>>}
     */
    public function savedForEdit(User $user, CarbonImmutable $today, CheckInPlan $plan): array
    {
        $day = $today->startOfDay()->toDateString();
        $questions = Question::with(['options' => fn ($q) => $q->where('is_active', true)->orderBy('option_no')])
            ->whereNotNull('code')
            ->where('is_active', true)
            ->forGender($user->gender)
            ->get()
            ->keyBy('code');

        $rows = DB::table('user_answers as ua')
            ->join('questions as q', 'q.id', '=', 'ua.question_id')
            ->leftJoin('question_options as qo', 'qo.id', '=', 'ua.option_id')
            ->where('ua.user_id', $user->id)
            ->whereNull('ua.ai_report_id')
            ->whereDate('ua.answered_date', $day)
            ->orderBy('ua.id')
            ->get(['ua.question_id', 'ua.option_id', 'ua.answer_value', 'ua.answer_status', 'q.code', 'qo.option_no']);

        $byCode = $questions;
        $latest = $this->latestAnswers($user, $questions->pluck('id', 'code'));
        $facts = $this->profileFacts($user, $latest, $today);
        if ($facts['has_diabetes'] && empty($latest['GATE-DIAB-01']['options'])) {
            $latest['GATE-DIAB-01'] = ['date' => $today->toDateString(), 'options' => [1], 'value' => null];
        }
        $pregnant = $facts['pregnant'];

        $isEligible = function (Question $q) use ($latest, $pregnant, $facts) {
            if ($pregnant && ! empty($q->config['exclude_if_pregnant'])) {
                return false;
            }
            if (isset($q->config['min_pregnancy_weeks'])) {
                return $pregnant && $facts['pregnancy_weeks'] !== null
                    && $facts['pregnancy_weeks'] >= (int) $q->config['min_pregnancy_weeks'];
            }
            if ($q->code === 'TREND-SUGAR-02' && $facts['recent_hba1c']) {
                return false;
            }

            return $this->eligible($q->config['eligible_if'] ?? [], $latest);
        };

        $entries = [];
        $rootCodes = [];

        foreach ($rows as $row) {
            $q = $byCode->get($row->code);
            if (! $q) {
                continue;
            }
            $qid = (string) $q->id;

            if ($row->answer_status === 'unknown') {
                $entries[$qid] = ['unknown' => true];
            } elseif (! empty($q->config['items']) && $row->option_no !== null && $row->answer_value !== null) {
                $entries[$qid]['items'][(string) $row->answer_value] = (int) $row->option_no;
            } elseif (! empty($q->config['number']['rows']) && $row->option_id !== null && $row->answer_value !== null) {
                $entries[$qid]['rowValues'][(string) $row->option_id] = (string) $row->answer_value;
            } elseif ($q->question_type === 'number' && $row->answer_value !== null) {
                $entries[$qid] = [
                    'raw' => (string) $row->answer_value,
                    'unit' => (string) ($q->config['number']['unit'] ?? ''),
                ];
            } elseif ($row->option_no !== null) {
                $entries[$qid]['optionNos'][] = (int) $row->option_no;
            }

            if ($q->code !== config('check_in.sweep_code') && empty($q->config['follow_up_only'])) {
                $rootCodes[$q->code] = true;
            }
        }

        foreach ($entries as &$entry) {
            if (isset($entry['optionNos'])) {
                $entry['optionNos'] = array_values(array_unique($entry['optionNos']));
            }
        }
        unset($entry);

        $rootCards = collect(array_keys($rootCodes))
            ->map(fn ($code) => $byCode->get($code))
            ->filter()
            ->values();

        foreach ($rootCards as $card) {
            $card->setRelation('options', $this->visibleOptions($card, $user, $latest));
        }

        $followUpCards = $this->collectFollowUpCards($questions, $rootCards, $plan->sweep, $isEligible, $facts);
        foreach ($followUpCards as $card) {
            $card->setRelation('options', $this->visibleOptions($card, $user, $latest));
        }

        return [
            'questions' => $rootCards,
            'follow_up_cards' => $followUpCards,
            'entries' => $entries,
        ];
    }

    /** Multi-hop closure of conditional follow-ups reachable from today's sweep and cards. */
    private function collectFollowUpCards(Collection $questions, Collection $cards, Question $sweep, callable $isEligible, array $facts): Collection
    {
        $reachable = $cards->pluck('code')->flip()->all();
        $reachable[$sweep->code] = true;
        $selected = collect();
        $candidates = $questions->filter(fn (Question $q) => ! empty($q->config['follow_up_only']) && ! empty($q->config['triggered_by']['code']));

        do {
            $added = false;
            foreach ($candidates as $q) {
                if (isset($reachable[$q->code]) || ! $isEligible($q)) {
                    continue;
                }
                $trigger = $q->config['triggered_by'];
                if (($trigger['condition'] ?? null) === 'heart_failure_gain'
                    && (! $facts['heart_failure'] || $facts['previous_weight_kg'] === null)) {
                    continue;
                }
                $pregnantParent = $facts['pregnant'] && isset($trigger['or_pregnant_parent']['code'])
                    && isset($reachable[$trigger['or_pregnant_parent']['code']]);
                if (isset($reachable[$trigger['code']]) || $pregnantParent) {
                    $selected->push($q);
                    $reachable[$q->code] = true;
                    $added = true;
                }
            }
        } while ($added);

        return $selected->values();
    }

    private function effectiveCadence(Question $q, array $latest): int
    {
        if (isset($q->config['device_cadence_days']) && in_array(1, $latest['GATE-BPDEV-01']['options'] ?? [], true)) {
            return (int) $q->config['device_cadence_days'];
        }

        return (int) ($q->config['cadence_days'] ?? 1);
    }

    /**
     * Safe clinical/demographic flags from the optional health profile + latest answers.
     *
     * @return array{has_diabetes:bool, pregnant:bool, pregnancy_weeks:?int, heart_failure:bool, bp_standing_risk:bool, recent_hba1c:bool, previous_weight_kg:?float}
     */
    private function profileFacts(User $user, array $latest, CarbonImmutable $today): array
    {
        $profile = $this->safeProfile($user);
        $sections = $profile?->sections ?? [];
        $conditions = $sections['conditions'] ?? [];
        $medicines = $sections['medicines'] ?? [];
        $sex = $sections['sex_health'] ?? [];

        $hasDiabetes = ($conditions['diabetes']['status'] ?? null) === 'yes'
            || ($medicines['diabetes_tablets']['status'] ?? null) === 'yes'
            || ($medicines['insulin']['status'] ?? null) === 'yes';

        $profileDate = $profile?->section_dates['sex_health'] ?? null;
        $pregnant = PregnancyWeeks::isPregnant(
            $latest['GATE-PREG-01'] ?? null,
            $sections,
            $profileDate,
            $today->toDateString(),
        );

        $heartFailure = ($conditions['heart_failure']['status'] ?? null) === 'yes';

        $birthYear = $sections['body']['birth_year'] ?? null;
        $age = is_numeric($birthYear) ? ($today->year - (int) $birthYear) : null;
        $bpStandingRisk = ($age !== null && $age >= 80)
            || ($hasDiabetes && (($conditions['diabetes']['type'] ?? null) === 'type2'));

        $hba1cDate = $sections['readings']['sugar']['date'] ?? null;
        $recentHba1c = isset($sections['readings']['sugar']['hba1c']) && is_string($hba1cDate)
            && $this->daysSince($hba1cDate, $today) < 180;

        $prevWeight = $latest['TREND-WEIGHT-01']['value'] ?? ($sections['body']['weight_kg'] ?? null);

        return [
            'has_diabetes' => $hasDiabetes,
            'pregnant' => $pregnant,
            'pregnancy_weeks' => $pregnant ? PregnancyWeeks::current(
                $latest['GATE-PREG-01B'] ?? null,
                $sections,
                $profile?->section_dates['sex_health'] ?? null,
                $today->toDateString(),
            ) : null,
            'heart_failure' => $heartFailure,
            'bp_standing_risk' => $bpStandingRisk,
            'recent_hba1c' => $recentHba1c,
            'previous_weight_kg' => is_numeric($prevWeight) ? (float) $prevWeight : null,
        ];
    }

    private function safeProfile(User $user): mixed
    {
        try {
            return $this->profiles->get($user);
        } catch (\Throwable $e) {
            Log::warning('check-in schedule: profile skipped', ['user_id' => $user->id, 'error' => get_class($e)]);

            return null;
        }
    }

    /**
     * The date and ticked option numbers of each question's latest answer.
     * An "unknown" answer counts as asked; a skipped question has no row.
     *
     * @param  Collection<string, int>  $ids  question id by code
     * @return array<string, array{date: string, options: list<int>}>
     */
    private function latestAnswers(User $user, Collection $ids): array
    {
        $codeById = $ids->flip();

        $rows = DB::table('user_answers as ua')
            ->leftJoin('question_options as qo', 'qo.id', '=', 'ua.option_id')
            ->where('ua.user_id', $user->id)
            ->whereNull('ua.ai_report_id')
            ->whereIn('ua.question_id', $ids->values())
            ->get(['ua.question_id', 'ua.answered_date', 'ua.answer_value', 'qo.option_no']);

        $latest = [];
        foreach ($rows as $row) {
            $code = $codeById[$row->question_id];
            $date = substr($row->answered_date, 0, 10);
            if (! isset($latest[$code]) || $date > $latest[$code]['date']) {
                $latest[$code] = ['date' => $date, 'options' => [], 'value' => null];
            }
            if ($date === $latest[$code]['date']) {
                if ($row->option_no !== null) {
                    $latest[$code]['options'][] = (int) $row->option_no;
                }
                if ($row->answer_value !== null) {
                    $latest[$code]['value'] = $row->answer_value;
                }
            }
        }

        return $latest;
    }

    /** Whole days since a date; a question never answered counts as infinitely long ago. */
    private function daysSince(?string $date, CarbonImmutable $today): float
    {
        if ($date === null) {
            return INF;
        }

        return (float) CarbonImmutable::parse($date)->startOfDay()->diffInDays($today, false);
    }

    private function overdue(Question $q, array $latest, CarbonImmutable $today): float
    {
        return $this->daysSince($latest[$q->code]['date'] ?? null, $today) / max(1, $this->effectiveCadence($q, $latest));
    }

    private function priorityRank(Question $q): int
    {
        return ($q->config['priority'] ?? 'habit') === 'clinical' ? 0 : 1;
    }

    /** Every listed gate must have a latest answer that ticked one of the listed options. */
    private function eligible(array $rule, array $latest): bool
    {
        foreach ($rule['requires'] ?? [] as $need) {
            if (array_intersect($need['options'], $latest[$need['code']]['options'] ?? []) === []) {
                return false;
            }
        }

        return true;
    }

    /**
     * The options this user is shown: by sex and by earlier answers.
     * (The sweep lists "(men)", "(women)" and diabetes-only options.)
     */
    private function visibleOptions(Question $q, User $user, array $latest): Collection
    {
        $byGender = $q->config['option_gender'] ?? [];
        $requires = $q->config['option_requires'] ?? [];

        return $q->options->filter(function ($option) use ($byGender, $requires, $user, $latest) {
            $no = (string) $option->option_no;
            if (isset($byGender[$no]) && $byGender[$no] !== $user->gender) {
                return false;
            }

            return $this->eligible(['requires' => $requires[$no] ?? []], $latest);
        })->values();
    }

    /**
     * Orders the warning-signs options so the body areas that hold an emergency sign are
     * listed first. The app shows them area by area in this order; levels never reach it.
     * Within an area (and among equal areas) the bank's order is kept.
     */
    private function emergencyAreasFirst(Question $q, Collection $options): Collection
    {
        $areas = $q->config['option_areas'] ?? [];
        $areaOf = fn ($option) => $areas[(string) $option->option_no] ?? '';

        $emergency = $options->filter(fn ($o) => $o->warning_level === 'emergency_now')->map($areaOf)->flip();
        $firstSeen = $options->map($areaOf)->unique()->values()->flip();

        return $options->sortBy([
            fn ($a, $b) => (isset($emergency[$areaOf($a)]) ? 0 : 1) <=> (isset($emergency[$areaOf($b)]) ? 0 : 1),
            fn ($a, $b) => $firstSeen[$areaOf($a)] <=> $firstSeen[$areaOf($b)],
            fn ($a, $b) => $a->option_no <=> $b->option_no,
        ])->values();
    }
}
