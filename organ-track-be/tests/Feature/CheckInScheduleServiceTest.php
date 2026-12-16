<?php

namespace Tests\Feature;

use App\Models\Question;
use App\Models\User;
use App\Models\UserAnswer;
use App\Services\CheckInScheduleService;
use Carbon\CarbonImmutable;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckInScheduleServiceTest extends TestCase
{
    use RefreshDatabase;

    private CheckInScheduleService $service;

    private CarbonImmutable $today;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        $this->service = app(CheckInScheduleService::class);
        $this->today = CarbonImmutable::parse('2027-01-11');
    }

    private function codes(User $user, ?CarbonImmutable $day = null): array
    {
        return $this->service->planFor($user, $day ?? $this->today)->questions->pluck('code')->all();
    }

    /** Record an answer: option number for choice questions, or a number value. */
    private function answer(User $user, string $code, CarbonImmutable $date, int|string|null $optionNo = 1, ?string $status = null): void
    {
        $question = Question::where('code', $code)->firstOrFail();
        $option = is_int($optionNo) ? $question->options()->where('option_no', $optionNo)->first() : null;

        UserAnswer::create([
            'user_id' => $user->id, 'question_id' => $question->id, 'option_id' => $option?->id,
            'answer_value' => is_string($optionNo) ? $optionNo : null,
            'answer_status' => $status ?? 'answered', 'answered_date' => $date->setTime(10, 0),
        ]);
    }

    public function test_new_user_gets_three_gates_then_core_within_12(): void
    {
        $codes = $this->codes(User::factory()->create(['gender' => 'male']));

        $this->assertSame(['GATE-MED-01', 'GATE-DIAB-01', 'GATE-TOB-01'], array_slice($codes, 0, 3));
        $this->assertSame(config('check_in.core'), array_slice($codes, 3, count(config('check_in.core'))));
        $this->assertCount(12, $codes);
    }

    public function test_female_only_gate_not_shown_to_male(): void
    {
        $male = $this->codes(User::factory()->create(['gender' => 'male']));
        $female = $this->codes(User::factory()->create(['gender' => 'female']));

        $this->assertNotContains('GATE-PREG-01', $male);
        $this->assertSame('GATE-PREG-01', $female[0]);
    }

    public function test_conditional_question_hidden_until_gate_says_yes(): void
    {
        config(['check_in.max_cards' => 60]);
        $user = User::factory()->create(['gender' => 'male']);
        $this->assertNotContains('ACT-BETEL-01', $this->codes($user));

        $this->answer($user, 'GATE-BETEL-01', $this->today->subDay(), 3);

        $this->assertContains('ACT-BETEL-01', $this->codes($user));
    }

    public function test_question_not_due_before_cadence(): void
    {
        config(['check_in.max_cards' => 60]);
        $user = User::factory()->create(['gender' => 'male']);

        $this->answer($user, 'ACT-FOOD-04', $this->today->subDays(6));
        $this->assertNotContains('ACT-FOOD-04', $this->codes($user));

        $this->answer($user, 'ACT-FOOD-06', $this->today->subDays(7));
        $this->assertContains('ACT-FOOD-06', $this->codes($user));
    }

    public function test_unknown_answer_counts_as_asked(): void
    {
        config(['check_in.max_cards' => 60]);
        $user = User::factory()->create(['gender' => 'male']);

        $this->answer($user, 'ACT-FOOD-04', $this->today->subDay(), null, 'unknown');

        $this->assertNotContains('ACT-FOOD-04', $this->codes($user));
    }

    public function test_sweep_due_after_seven_calendar_days_not_before(): void
    {
        $user = User::factory()->create(['gender' => 'male']);
        $this->assertTrue($this->service->planFor($user, $this->today)->sweepDue);

        $this->answer($user, 'SIGN-SCREEN-01', $this->today->subDays(6), 37);
        $this->assertFalse($this->service->planFor($user, $this->today)->sweepDue);

        $this->answer($user, 'SIGN-SCREEN-01', $this->today->subDays(7), 37);
        $this->assertFalse($this->service->planFor($user, $this->today)->sweepDue, 'the newer answer counts');
        $this->assertTrue($this->service->planFor($user, $this->today->addDay())->sweepDue);
    }

    public function test_sweep_never_in_card_list_and_always_present(): void
    {
        $plan = $this->service->planFor(User::factory()->create(['gender' => 'male']), $this->today);

        $this->assertNotContains('SIGN-SCREEN-01', $plan->questions->pluck('code')->all());
        $this->assertSame('SIGN-SCREEN-01', $plan->sweep->code);
        $this->assertCount(33, $plan->sweep->options, 'a man does not see the 4 women-only options or the pregnancy option');
    }

    public function test_new_user_sees_the_low_blood_sugar_sign_before_any_gate_is_answered(): void
    {
        foreach (['male', 'female'] as $gender) {
            $numbers = $this->service->planFor(User::factory()->create(['gender' => $gender]), $this->today)->sweep->options->pluck('option_no')->all();
            $this->assertContains(28, $numbers, $gender);
        }
    }

    public function test_pregnant_flag_follows_the_latest_pregnancy_gate_answer(): void
    {
        $woman = User::factory()->create(['gender' => 'female']);
        $this->assertFalse($this->service->planFor($woman, $this->today)->pregnant);

        $this->answer($woman, 'GATE-PREG-01', $this->today->subDays(3), 1);
        $this->assertTrue($this->service->planFor($woman, $this->today)->pregnant);

        $this->answer($woman, 'GATE-PREG-01', $this->today->subDay(), 2);
        $this->assertFalse($this->service->planFor($woman, $this->today)->pregnant);
    }

    public function test_sweep_options_follow_sex_and_diabetes_gate(): void
    {
        $woman = User::factory()->create(['gender' => 'female']);
        $this->answer($woman, 'GATE-DIAB-01', $this->today->subDay(), 1);

        $numbers = $this->service->planFor($woman, $this->today)->sweep->options->pluck('option_no')->all();

        $this->assertContains(28, $numbers);
        $this->assertContains(29, $numbers);
        $this->assertContains(30, $numbers);
        $this->assertNotContains(18, $numbers);
        $this->assertNotContains(33, $numbers);
    }

    public function test_mood_pair_reserved_when_due(): void
    {
        $this->activateMood();
        $user = User::factory()->create(['gender' => 'male']);
        foreach (config('check_in.gate_order') as $gate) {
            if ($gate !== 'GATE-PREG-01') {
                $this->answer($user, $gate, $this->today->subDay(), 1);
            }
        }

        $codes = $this->codes($user);

        $this->assertSame(['MOOD-PHQ-01', 'MOOD-GAD-01'], array_slice($codes, count(config('check_in.core')), 2));
    }

    public function test_most_overdue_comes_first(): void
    {
        $user = User::factory()->create(['gender' => 'male']);
        foreach (Question::whereNotNull('code')->where('is_active', true)->get() as $q) {
            $this->answer($user, $q->code, $this->today->subDay(), $q->question_type === 'number' ? '1' : 1);
        }
        $this->answer($user, 'ACT-FOOD-04', $this->today->subDays(20));
        $this->answer($user, 'ACT-FOOD-06', $this->today->subDays(8));
        // Most recent answers win, so re-answer the two older ones as the latest for their question only.
        UserAnswer::where('question_id', Question::where('code', 'ACT-FOOD-04')->value('id'))
            ->where('answered_date', '>', $this->today->subDays(2))->delete();
        UserAnswer::where('question_id', Question::where('code', 'ACT-FOOD-06')->value('id'))
            ->where('answered_date', '>', $this->today->subDays(2))->delete();

        $others = array_values(array_diff($this->codes($user), config('check_in.core')));

        $this->assertSame(['ACT-FOOD-04', 'ACT-FOOD-06'], $others);
    }

    public function test_never_more_than_12_cards(): void
    {
        $this->assertLessThanOrEqual(12, count($this->codes(User::factory()->create(['gender' => 'female']))));
    }

    public function test_ninety_day_simulation_two_per_week(): void
    {
        $this->simulate('two', fn (int $d) => in_array($d % 7, [0, 3], true), maxSweepGap: 7 + 4);
    }

    public function test_ninety_day_simulation_five_per_week(): void
    {
        $this->simulate('five', fn (int $d) => $d % 7 < 5, maxSweepGap: 7 + 3);
    }

    public function test_ninety_day_simulation_woman_with_diabetes_and_pregnancy_five_per_week(): void
    {
        $this->simulate('woman', fn (int $d) => $d % 7 < 5, maxSweepGap: 7 + 3, gender: 'female', gates: ['GATE-DIAB-01' => 1, 'GATE-PREG-01' => 1]);
    }

    public function test_sweep_lists_the_areas_with_an_emergency_sign_first(): void
    {
        $options = $this->service->planFor(User::factory()->create(['gender' => 'female']), $this->today)->sweep->options;
        $levels = $options->pluck('warning_level', 'option_no');

        $areaOf = fn ($option) => Question::where('code', 'SIGN-SCREEN-01')->first()->config['option_areas'][(string) $option->option_no];
        $order = [];
        foreach ($options as $option) {
            $order[$areaOf($option)] ??= false;
            $order[$areaOf($option)] = $order[$areaOf($option)] || $option->warning_level === 'emergency_now';
        }
        $flags = array_values($order);
        $firstNonEmergency = array_search(false, $flags, true);
        $this->assertNotFalse($firstNonEmergency);
        $this->assertNotContains(true, array_slice($flags, $firstNonEmergency), 'an area with an emergency sign comes after one without');
        $this->assertSame('emergency_now', $levels[$options->first()->option_no]);
    }

    public function test_ninety_day_simulation_every_day(): void
    {
        $this->simulate('seven', fn (int $d) => true, maxSweepGap: 7);
    }

    private function openSign(User $user, string $code, string $status, string $lastAsked): void
    {
        \App\Models\OpenSign::create(['user_id' => $user->id, 'sign_code' => $code, 'status' => $status, 'opened_on' => '2027-01-01', 'last_asked_on' => $lastAsked]);
    }

    public function test_fever_cards_come_first_and_outside_the_cap(): void
    {
        $user = User::factory()->create(['gender' => 'male']);
        $this->openSign($user, 'SIGN-FEVER-01', 'fever_watch', '2027-01-10');

        $codes = $this->codes($user);

        $this->assertSame(['SIGN-FEVER-01A', 'SIGN-FEVER-01B'], array_slice($codes, 0, 2));
        $this->assertCount(14, $codes, 'the normal 12 cards plus the two fever cards');
        $this->assertSame('SIGN-SCREEN-01', $this->service->planFor($user, $this->today)->sweep->code);
    }

    public function test_fever_cards_never_in_the_normal_list(): void
    {
        $user = User::factory()->create(['gender' => 'male']);

        for ($d = 0; $d < 30; $d++) {
            $codes = $this->codes($user, $this->today->addDays($d));
            $this->assertNotContains('SIGN-FEVER-01A', $codes);
            $this->assertNotContains('SIGN-FEVER-01B', $codes);
        }
    }

    public function test_sign_follow_ups_are_listed(): void
    {
        $user = User::factory()->create(['gender' => 'male']);
        $this->openSign($user, 'SIGN-SCREEN-01#14', 'active', '2027-01-10');

        $plan = $this->service->planFor($user, $this->today);

        $this->assertSame(['SIGN-SCREEN-01#14'], $plan->signFollowUps->pluck('sign_code')->all());
    }

    public function test_conditional_follow_up_cards_included_only_when_parent_is_due(): void
    {
        $user = User::factory()->create(['gender' => 'male']);
        foreach (config('check_in.gate_order') as $gate) {
            if ($gate !== 'GATE-PREG-01') {
                $this->answer($user, $gate, $this->today->subDay(), $gate === 'GATE-ALC-01' ? 3 : 1);
            }
        }
        // Make ACT-HEAT-01 and ACT-ALC-01 clearly most overdue.
        foreach (Question::whereNotNull('code')->where('is_active', true)->where('config->follow_up_only', null)->get() as $q) {
            if (! in_array($q->code, ['ACT-HEAT-01', 'ACT-ALC-01', ...config('check_in.gate_order')], true)) {
                $this->answer($user, $q->code, $this->today->subDay(), $q->question_type === 'number' ? '1' : 1);
            }
        }

        $plan = $this->service->planFor($user, $this->today);
        $followUpCodes = $plan->followUpCards->pluck('code')->all();

        $this->assertContains('ACT-HEAT-02', $followUpCodes);
        $this->assertContains('ACT-ALC-02', $followUpCodes);
        $this->assertNotContains('SIGN-FEVER-01A', $followUpCodes);

        // Once parents are answered today (no longer due), follow_up_cards clears them.
        $this->answer($user, 'ACT-HEAT-01', $this->today, 1);
        $this->answer($user, 'ACT-ALC-01', $this->today, '0');
        $after = $this->service->planFor($user, $this->today)->followUpCards->pluck('code')->all();
        $this->assertNotContains('ACT-HEAT-02', $after);
        $this->assertNotContains('ACT-ALC-02', $after);
    }

    private function activateMood(): void
    {
        Question::whereIn('code', config('check_in.mood'))->update([
            'is_active' => true,
            'config' => json_encode(['cadence_days' => 14, 'priority' => 'clinical']),
        ]);
    }

    private function simulate(string $label, callable $checksIn, int $maxSweepGap, string $gender = 'male', array $gates = []): void
    {
        $this->activateMood();
        $user = User::factory()->create(['gender' => $gender]);
        $start = CarbonImmutable::parse('2027-02-01');
        foreach ($gates as $code => $optionNo) {
            $this->answer($user, $code, $start->subDay(), $optionNo);
        }
        $asked = [];
        $moodDays = [];
        $sweepDays = [];

        for ($d = 0; $d < 90; $d++) {
            if (! $checksIn($d)) {
                continue;
            }
            $day = $start->addDays($d);
            $plan = $this->service->planFor($user, $day);

            $this->assertLessThanOrEqual(12, $plan->questions->count(), "$label day $d");

            foreach ($plan->questions as $q) {
                $asked[$q->code] = true;
                if ($q->code === 'MOOD-PHQ-01') {
                    $moodDays[] = $d;
                }
                $q->question_type === 'number' ? $this->answer($user, $q->code, $day, '1') : $this->answer($user, $q->code, $day, 1);
            }
            if ($plan->sweepDue) {
                $sweepDays[] = $d;
                $this->answer($user, 'SIGN-SCREEN-01', $day, 37);
            }
        }

        $expected = Question::whereNotNull('code')->where('is_active', true)->whereIn('gender', ['common', $gender])
            ->get()->filter(fn ($q) => empty($q->config['eligible_if']) && empty($q->config['follow_up_only'])
                && ! (($gates['GATE-PREG-01'] ?? null) === 1 && ! empty($q->config['exclude_if_pregnant']))
                && $q->code !== 'SIGN-SCREEN-01' && ! array_key_exists($q->code, $gates))->pluck('code')->all();
        $this->assertSame([], array_values(array_diff($expected, array_keys($asked))), "$label: never asked");

        $this->assertNotEmpty($moodDays, "$label: mood never asked");
        $gaps = array_map(fn ($a, $b) => $b - $a, $moodDays, array_slice($moodDays, 1));
        $this->assertLessThanOrEqual(14 + 7, max($gaps ?: [0]), "$label: mood gap");

        $sweepGaps = array_map(fn ($a, $b) => $b - $a, $sweepDays, array_slice($sweepDays, 1));
        $this->assertLessThanOrEqual($maxSweepGap, max($sweepGaps ?: [0]), "$label: sweep gap");
        $this->assertSame(0, $sweepDays[0], "$label: sweep on the first check-in");
    }

    public function test_missing_fever_questions_are_logged_not_fatal(): void
    {
        \Illuminate\Support\Facades\Log::spy();
        Question::whereIn('code', ['SIGN-FEVER-01A', 'SIGN-FEVER-01B'])->update(['is_active' => false]);
        $user = User::factory()->create(['gender' => 'male']);
        $this->openSign($user, 'SIGN-FEVER-01', 'fever_watch', '2027-01-10');

        $this->assertNotContains('SIGN-FEVER-01A', $this->codes($user));

        \Illuminate\Support\Facades\Log::shouldHaveReceived('warning')->withArgs(fn ($message) => str_contains($message, 'fever questions are not seeded'));
    }

    public function test_bp_weekly_cadence_pregnancy_waist_exclusion_and_profile_diabetes_rules(): void
    {
        config(['check_in.max_cards' => 60]);
        $woman = User::factory()->create(['gender' => 'female']);
        \App\Models\HealthProfile::create([
            'user_id' => $woman->id,
            'consent' => true,
            'sections' => [
                'conditions' => ['diabetes' => ['status' => 'yes', 'type' => 'type2']],
                'readings' => ['sugar' => ['hba1c' => 6.8, 'date' => $this->today->subDays(30)->toDateString()]],
            ],
        ]);
        $this->answer($woman, 'GATE-PREG-01', $this->today->subDay(), 1); // pregnant
        $this->answer($woman, 'GATE-BPDEV-01', $this->today->subDay(), 1); // has home BP machine
        $this->answer($woman, 'TREND-BP-01A', $this->today->subDays(7), 1); // due at 7 days for device owners

        $codes = $this->codes($woman);

        $this->assertContains('TREND-BP-01A', $codes);
        $this->assertNotContains('TREND-WAIST-01', $codes, 'waist skipped in pregnancy');
        $this->assertContains('TREND-SUGAR-01A', $codes, 'profile diabetes unlocks home sugar');
        $this->assertNotContains('TREND-SUGAR-02', $codes, 'recent HbA1c in profile skips prompt');
    }

    public function test_side_sleep_only_from_28_known_weeks_and_weeks_follow_up_offered(): void
    {
        config(['check_in.max_cards' => 60]);
        $yesterday = $this->today->subDay();
        $woman = fn () => User::factory()->create(['gender' => 'female']);

        $late = $woman();
        $this->answer($late, 'GATE-PREG-01', $yesterday, 1);
        $this->answer($late, 'GATE-PREG-01B', $yesterday->subDays(14), '28'); // 28 + 2 weeks = 30
        $plan = $this->service->planFor($late, $this->today);
        $this->assertContains('ACT-SLEEP-04', $plan->questions->pluck('code')->all());
        $this->assertSame(30, $plan->context['pregnancy_weeks']);

        $early = $woman();
        $this->answer($early, 'GATE-PREG-01', $yesterday, 1);
        $this->answer($early, 'GATE-PREG-01B', $yesterday, '20');
        $plan = $this->service->planFor($early, $this->today);
        $this->assertNotContains('ACT-SLEEP-04', $plan->questions->pluck('code')->all(), 'under 28 weeks');
        $this->assertSame(20, $plan->context['pregnancy_weeks']);

        $unknown = $woman();
        $this->answer($unknown, 'GATE-PREG-01', $yesterday, 1);
        $this->answer($unknown, 'GATE-PREG-01B', $yesterday, null, 'unknown');
        $plan = $this->service->planFor($unknown, $this->today);
        $this->assertNotContains('ACT-SLEEP-04', $plan->questions->pluck('code')->all(), 'weeks unknown: never asked');
        $this->assertNull($plan->context['pregnancy_weeks']);

        $profile = $woman();
        \App\Models\HealthProfile::create([
            'user_id' => $profile->id,
            'consent' => true,
            'sections' => ['sex_health' => ['pregnant' => 'yes', 'due_date' => $this->today->addDays(70)->toDateString()]],
        ]);
        $plan = $this->service->planFor($profile, $this->today);
        $this->assertContains('ACT-SLEEP-04', $plan->questions->pluck('code')->all(), 'profile due date in 10 weeks = 30 weeks');
        $this->assertSame(30, $plan->context['pregnancy_weeks']);

        $notPregnant = $woman();
        $this->answer($notPregnant, 'GATE-PREG-01', $yesterday, 2);
        $this->answer($notPregnant, 'GATE-PREG-01B', $yesterday->subDays(200), '30');
        $plan = $this->service->planFor($notPregnant, $this->today);
        $this->assertNotContains('ACT-SLEEP-04', $plan->questions->pluck('code')->all());
        $this->assertNull($plan->context['pregnancy_weeks']);

        $newWoman = $woman();
        $plan = $this->service->planFor($newWoman, $this->today);
        $this->assertContains('GATE-PREG-01', $plan->questions->pluck('code')->all());
        $this->assertContains('GATE-PREG-01B', $plan->followUpCards->pluck('code')->all(), 'weeks asked inline after Yes');
    }

    public function test_sweep_sign_follow_up_drills_are_returned_in_follow_up_cards_by_gender_and_pregnancy(): void
    {
        $woman = User::factory()->create(['gender' => 'female']);
        $plan = $this->service->planFor($woman, $this->today);
        $followCodes = $plan->followUpCards->pluck('code')->all();
        $questionCodes = $plan->questions->pluck('code')->all();

        foreach (['SIGN-CHEST-01A', 'SIGN-CHEST-01B', 'SIGN-PREG-01A', 'SIGN-PREG-01B', 'SIGN-WOMEN-01', 'SIGN-WOMEN-02A', 'SIGN-WOMEN-02B', 'SIGN-BREAST-01'] as $expected) {
            $this->assertContains($expected, $followCodes, $expected);
            $this->assertNotContains($expected, $questionCodes, "{$expected} must never crowd main 12-card queue");
        }
        $this->assertNotContains('SIGN-MEN-01', $followCodes);
        $this->assertFalse($plan->context['pregnant']);

        // Pregnant woman skips SIGN-PREG-01A and still receives SIGN-PREG-01B directly from SIGN-SCREEN-01#29
        $this->answer($woman, 'GATE-PREG-01', $this->today->subDay(), 1);
        $pregPlan = $this->service->planFor($woman, $this->today);
        $pregFollow = $pregPlan->followUpCards->pluck('code')->all();
        $this->assertNotContains('SIGN-PREG-01A', $pregFollow);
        $this->assertContains('SIGN-PREG-01B', $pregFollow);
        $this->assertTrue($pregPlan->context['pregnant']);

        // Male user gets SIGN-MEN-01 and no women/pregnancy drills
        $man = User::factory()->create(['gender' => 'male']);
        $manFollow = $this->service->planFor($man, $this->today)->followUpCards->pluck('code')->all();
        $this->assertContains('SIGN-MEN-01', $manFollow);
        foreach (['SIGN-WOMEN-01', 'SIGN-WOMEN-02A', 'SIGN-BREAST-01', 'SIGN-PREG-01A', 'SIGN-PREG-01B'] as $excluded) {
            $this->assertNotContains($excluded, $manFollow);
        }
    }

    public function test_gate_med_stopped_option_unlocks_act_med_while_no_prescribed_skips_it(): void
    {
        config(['check_in.max_cards' => 60]);

        $gate = Question::where('code', 'GATE-MED-01')->with('options')->firstOrFail();
        $cardPayload = (new \App\Http\Resources\CheckInCardResource($gate))->resolve();
        $optionNos = collect($cardPayload['options'])->pluck('option_no')->values()->all();
        $this->assertSame([1, 5, 2, 3, 4], $optionNos);

        $noMedUser = User::factory()->create(['gender' => 'male']);
        $this->answer($noMedUser, 'GATE-MED-01', $this->today->subDay(), 2);
        $this->assertNotContains('ACT-MED-01', $this->codes($noMedUser));

        $stoppedMedUser = User::factory()->create(['gender' => 'male']);
        $this->answer($stoppedMedUser, 'GATE-MED-01', $this->today->subDay(), 5);
        $this->assertContains('ACT-MED-01', $this->codes($stoppedMedUser));
    }
}
