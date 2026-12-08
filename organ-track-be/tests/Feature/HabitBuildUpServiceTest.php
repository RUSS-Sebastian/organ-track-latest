<?php

namespace Tests\Feature;

use App\Models\HealthProfile;
use App\Models\Organ;
use App\Models\Question;
use App\Models\User;
use App\Models\UserAnswer;
use App\Services\HabitBuildUpService;
use Carbon\CarbonImmutable;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HabitBuildUpServiceTest extends TestCase
{
    use RefreshDatabase;

    private const TODAY = '2027-01-31';

    private User $user;

    private HabitBuildUpService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        $this->user = User::factory()->create(['gender' => 'female']);
        $this->service = app(HabitBuildUpService::class);
    }

    private function daysAgo(int $days): string
    {
        return CarbonImmutable::parse(self::TODAY)->subDays($days)->toDateString();
    }

    /** One answer: option numbers, or a number value, or a status without either. */
    private function answer(string $code, int $daysAgo, array $options = [], ?string $value = null, string $status = 'answered', ?User $user = null): void
    {
        $question = Question::with('options')->where('code', $code)->firstOrFail();
        $ids = array_map(fn ($no) => $question->options->firstWhere('option_no', $no)->id, $options);

        foreach ($ids ?: [null] as $optionId) {
            UserAnswer::create([
                'user_id' => ($user ?? $this->user)->id,
                'question_id' => $question->id,
                'option_id' => $optionId,
                'answered_date' => $this->daysAgo($daysAgo),
                'answer_value' => $value,
                'answer_status' => $status,
            ]);
        }
    }

    /** Multi-row number answer: [option_no => value]. */
    private function answerRows(string $code, int $daysAgo, array $rowsByOptionNo, ?User $user = null): void
    {
        $question = Question::with('options')->where('code', $code)->firstOrFail();
        foreach ($rowsByOptionNo as $optionNo => $value) {
            $option = $question->options->firstWhere('option_no', $optionNo);
            UserAnswer::create([
                'user_id' => ($user ?? $this->user)->id,
                'question_id' => $question->id,
                'option_id' => $option->id,
                'answered_date' => $this->daysAgo($daysAgo),
                'answer_value' => (string) $value,
                'answer_status' => 'answered',
            ]);
        }
    }

    private function summary(string $organ, ?User $user = null): array
    {
        return collect($this->service->summaries($user ?? $this->user, self::TODAY))->firstWhere('name', $organ);
    }

    private function detail(string $organ): array
    {
        return $this->service->detail($this->user, Organ::where('name', $organ)->value('id'), self::TODAY);
    }

    private function codes(array $lines): array
    {
        return array_column($lines, 'code');
    }

    public function test_new_user_has_no_counts_and_not_enough_everywhere(): void
    {
        $summaries = $this->service->summaries($this->user, self::TODAY);

        $this->assertCount(15, $summaries);
        $this->assertContains('Uterus', array_column($summaries, 'name'));
        $this->assertNotContains('Prostate', array_column($summaries, 'name'));
        foreach ($summaries as $summary) {
            $this->assertFalse($summary['enough'], $summary['name']);
            $this->assertSame(0, $summary['watch'] + $summary['helping'], $summary['name']);
        }
    }

    public function test_majority_needs_more_than_half_of_at_least_three_days(): void
    {
        $this->answer('ACT-FOOD-05', 1, [2]);
        $this->answer('ACT-FOOD-05', 2, [3]);
        $this->answer('ACT-FOOD-05', 3, [1]);
        $this->answer('ACT-FOOD-05', 4, [1]);

        $this->assertSame(0, $this->summary('Heart')['watch'], '2 of 4 is not more than half');
        $this->assertFalse($this->summary('Heart')['enough'], 'other heart habits are unanswered');

        $this->answer('ACT-FOOD-05', 5, [4]);

        $this->assertSame(1, $this->summary('Heart')['watch']);
        $this->assertTrue($this->summary('Heart')['enough'], 'something to watch is always shown');
        $line = $this->detail('Heart')['watch'][0];
        $this->assertSame(['ACT-FOOD-05', 3, 5, 'day'], [$line['code'], $line['days'], $line['answered'], $line['period']]);
        $this->assertSame('strong', $line['strength']);
    }

    public function test_fewer_than_three_day_answers_are_not_enough(): void
    {
        $this->answer('ACT-FOOD-05', 1, [4]);
        $this->answer('ACT-FOOD-05', 2, [4]);

        $this->assertSame(0, $this->summary('Heart')['watch']);
        $this->assertFalse($this->summary('Heart')['enough']);
        $this->assertContains('ACT-FOOD-05', $this->codes($this->detail('Heart')['not_enough']));
    }

    public function test_any_rule_counts_a_single_drinking_answer(): void
    {
        $this->answer('ACT-ALC-01', 2, [], '1');

        $this->assertSame(1, $this->summary('Liver')['watch']);
        $line = $this->detail('Liver')['watch'][0];
        $this->assertSame('period', $line['period']);
        $this->assertSame('1 of the last 7 days', $line['answer_en']);
        $this->assertSame($this->daysAgo(2), $line['answered_on']);
    }

    public function test_a_daily_any_rule_habit_counts_below_the_minimum(): void
    {
        $this->answer('ACT-BETEL-01', 0, [], '4');

        $this->assertContains('ACT-BETEL-01', $this->codes($this->detail('Heart')['weak']));
    }

    public function test_unknown_and_not_sure_options_never_count(): void
    {
        foreach ([1, 2, 3] as $day) {
            $this->answer('ACT-FOOD-05', $day, [], null, 'unknown');
        }
        foreach ([4, 5, 6] as $day) {
            $this->answer('ACT-FOOD-05', $day, [5]); // "I don't know"
        }
        $this->answer('ACT-ALC-01', 1, [], null, 'unknown');

        foreach (['Heart', 'Liver'] as $organ) {
            $this->assertFalse($this->summary($organ)['enough'], $organ);
            $this->assertSame(0, $this->summary($organ)['watch'], $organ);
        }
    }

    public function test_a_zero_is_an_answer_but_not_a_habit(): void
    {
        $this->answer('ACT-ALC-01', 1, [], '0');

        $this->assertNotContains('ACT-ALC-01', $this->codes($this->detail('Liver')['not_enough']));
        $this->assertSame(0, $this->summary('Liver')['watch']);
    }

    public function test_answers_outside_the_window_or_after_today_are_ignored(): void
    {
        $this->answer('ACT-ALC-01', 30, [], '7');
        $this->answer('ACT-ALC-01', -1, [], '7');

        $this->assertSame(0, $this->summary('Liver')['watch']);
        $this->assertFalse($this->summary('Liver')['enough']);

        $this->answer('ACT-ALC-01', 29, [], '7');

        $this->assertSame(1, $this->summary('Liver')['watch']);
    }

    public function test_period_question_uses_the_latest_answer(): void
    {
        $this->answer('ACT-FOOD-07', 14, [4]);
        $this->answer('ACT-FOOD-07', 7, [1]);

        $this->assertSame(0, $this->summary('Intestine')['watch']);
        $this->assertNotContains('ACT-FOOD-07', $this->codes($this->detail('Intestine')['not_enough']));

        $this->answer('ACT-FOOD-07', 0, [3]);

        $this->assertSame(1, $this->summary('Intestine')['watch']);
    }

    public function test_helping_habits_are_counted_apart(): void
    {
        foreach ([0, 1, 2] as $day) {
            $this->answer('ACT-MOVE-01', $day, [2]);
        }

        $this->assertSame(1, $this->summary('Heart')['helping']);
        $this->assertSame(0, $this->summary('Heart')['watch']);
        $this->assertSame(['ACT-MOVE-01'], $this->codes($this->detail('Heart')['helping']));
    }

    public function test_weak_lines_are_listed_but_not_counted_on_the_tile(): void
    {
        foreach ([0, 1, 2] as $day) {
            $this->answer('ACT-FOOD-03', $day, [4]);
        }

        $this->assertSame(0, $this->summary('Heart')['watch']);
        $this->assertSame(['ACT-FOOD-03'], $this->codes($this->detail('Heart')['weak']));
        $this->assertSame([], $this->detail('Heart')['watch']);
    }

    public function test_pregnancy_links_only_for_pregnant_users(): void
    {
        $this->answer('ACT-ALC-01', 1, [], '3');

        $this->assertSame(0, $this->summary('Uterus')['watch']);

        $this->answer('GATE-PREG-01', 1, [1]);

        $this->assertSame(1, $this->summary('Uterus')['watch']);
    }

    public function test_tobacco_gate_counts_while_the_cigarette_question_is_off(): void
    {
        Question::where('code', 'ACT-TOB-01')->update(['is_active' => false]);
        $this->answer('GATE-TOB-01', 29, [3]);

        $this->assertSame(1, $this->summary('Lungs')['watch']);
        $this->assertSame(1, $this->summary('Heart')['watch']);

        Question::where('code', 'ACT-TOB-01')->update(['is_active' => true]);

        $this->assertSame(0, $this->summary('Lungs')['watch']);
    }

    public function test_tobacco_gate_answer_does_not_expire(): void
    {
        Question::where('code', 'ACT-TOB-01')->update(['is_active' => false]);
        $this->answer('GATE-TOB-01', 80, [3]);

        $this->assertSame(1, $this->summary('Lungs')['watch']);
    }

    public function test_profile_smoker_counts_until_the_gate_says_otherwise(): void
    {
        Question::where('code', 'ACT-TOB-01')->update(['is_active' => false]);
        HealthProfile::create(['user_id' => $this->user->id, 'consent' => false, 'sections' => ['lifestyle' => ['smoking' => ['status' => 'current']]]]);

        $this->assertSame(1, $this->summary('Lungs')['watch']);

        $this->answer('GATE-TOB-01', 1, [2]); // used to, stopped

        $this->assertSame(0, $this->summary('Lungs')['watch']);
    }

    public function test_removed_organ_is_marked_removed(): void
    {
        HealthProfile::create(['user_id' => $this->user->id, 'consent' => false, 'sections' => ['operations' => ['removed' => ['gallbladder' => 'yes']]]]);

        $this->assertTrue($this->summary('Gall Bladder')['removed']);
        $this->assertTrue($this->detail('Gall Bladder')['removed']);
        $this->assertFalse($this->summary('Heart')['removed']);
    }

    public function test_other_users_answers_do_not_count(): void
    {
        $other = User::factory()->create(['gender' => 'female']);
        $this->answer('ACT-ALC-01', 1, [], '5', 'answered', $other);

        $this->assertSame(0, $this->summary('Liver')['watch']);
        $this->assertSame(1, $this->summary('Liver', $other)['watch']);
    }

    public function test_symptom_questionnaire_answers_are_ignored(): void
    {
        $this->answer('ACT-ALC-01', 1, [], '5');
        $report = \App\Models\AiReport::create(['user_id' => $this->user->id, 'answered_date' => self::TODAY, 'ai_response' => [], 'report_name' => 'x']);
        UserAnswer::query()->update(['ai_report_id' => $report->id]);

        $this->assertSame(0, $this->summary('Liver')['watch']);
    }

    public function test_detail_returns_null_for_an_organ_the_user_does_not_have(): void
    {
        $this->assertNull($this->service->detail($this->user, Organ::where('name', 'Prostate')->value('id'), self::TODAY));
        $this->assertNull($this->service->detail($this->user, 9999, self::TODAY));
    }

    public function test_today_effects_list_todays_links_only(): void
    {
        $this->answer('ACT-ALC-01', 0, [], '2');
        $this->answer('ACT-MOVE-01', 0, [1]);
        $this->answer('ACT-FOOD-05', 1, [4]);
        $this->answer('ACT-FOOD-03', 0, [4]); // weak links only: not announced

        $effects = collect($this->service->todayEffects($this->user, self::TODAY))->keyBy('code');

        $this->assertEqualsCanonicalizing(['ACT-ALC-01', 'ACT-MOVE-01'], $effects->keys()->all());
        $this->assertSame('harms', $effects['ACT-ALC-01']['effect']);
        $this->assertContains('Liver', $effects['ACT-ALC-01']['organs']);
        $this->assertNotContains('Uterus', $effects['ACT-ALC-01']['organs'], 'pregnancy-only link');
        $this->assertSame('helps', $effects['ACT-MOVE-01']['effect']);
        $this->assertNotSame('', $effects['ACT-MOVE-01']['title_mm']);
    }

    public function test_private_habits_are_marked_for_the_privacy_mask(): void
    {
        $this->answer('ACT-ALC-01', 0, [], '2');
        foreach ([0, 1, 2] as $day) {
            $this->answer('ACT-FOOD-05', $day, [4]);
        }

        $lines = collect($this->detail('Heart')['watch'])->keyBy('code');
        $this->assertTrue($lines['ACT-ALC-01']['sensitive']);
        $this->assertFalse($lines['ACT-FOOD-05']['sensitive']);
        $effects = collect($this->service->todayEffects($this->user, self::TODAY))->keyBy('code');
        $this->assertTrue($effects['ACT-ALC-01']['sensitive']);
        $this->assertFalse($effects['ACT-FOOD-05']['sensitive']);
        $this->assertTrue(collect($this->detail('Liver')['watch'])->first()['sensitive']);
    }

    public function test_detail_says_whether_there_is_enough_to_go_on(): void
    {
        $this->assertFalse($this->detail('Liver')['enough']);

        $this->answer('ACT-ALC-01', 0, [], '0');
        $this->answer('GATE-TOB-01', 0, [1]);
        $this->answer('ACT-PAIN-02', 0, [1]);

        $this->assertTrue($this->detail('Liver')['enough']);
        $this->assertSame([], $this->detail('Liver')['watch']);
    }

    public function test_the_all_clear_needs_every_counted_harm_habit_of_the_organ(): void
    {
        $this->answer('GATE-TOB-01', 0, [1]);
        $this->answer('ACT-ALC-01', 0, [], '0');

        foreach (['Heart', 'Lungs', 'Brain', 'Kidney'] as $organ) {
            $this->assertFalse($this->summary($organ)['enough'], $organ);
        }

        $this->answer('ACT-TOB-03', 0, [], '0'); // the last counted harm habit of the lungs

        $this->assertTrue($this->summary('Lungs')['enough']);
        $this->assertFalse($this->summary('Heart')['enough']);
    }

    public function test_a_gate_that_rules_a_habit_out_counts_as_answered(): void
    {
        $this->answer('GATE-TOB-01', 1, [1]);
        $this->answer('ACT-PAIN-02', 1, [1]);
        $this->answer('GATE-ALC-01', 1, [3]); // drinks now: the habit question still has to be answered

        $this->assertFalse($this->summary('Liver')['enough']);

        $this->answer('GATE-ALC-01', 0, [2]); // used to, stopped

        $this->assertTrue($this->summary('Liver')['enough']);
        $this->assertNotContains('ACT-ALC-01', $this->codes($this->detail('Liver')['not_enough']));
    }

    public function test_an_old_gate_answer_rules_nothing_out(): void
    {
        $this->answer('GATE-TOB-01', 1, [1]);
        $this->answer('GATE-ALC-01', 91, [1]);

        $this->assertFalse($this->summary('Liver')['enough']);
    }

    public function test_helps_only_and_weak_only_organs_never_read_as_clear(): void
    {
        $this->answer('ACT-MOVE-02', 0, [], '0');
        foreach ([0, 1, 2] as $day) {
            $this->answer('ACT-FOOD-03', $day, [4]);
        }

        $this->assertFalse($this->summary('Muscles')['enough']);
        $this->assertFalse($this->summary('Gall Bladder')['enough']);
    }

    public function test_a_not_sure_pregnancy_answer_does_not_override_the_profile(): void
    {
        HealthProfile::create(['user_id' => $this->user->id, 'consent' => false, 'sections' => ['sex_health' => ['pregnant' => 'yes']]]);
        $this->answer('GATE-PREG-01', 1, [3]); // not sure
        $this->answer('ACT-ALC-01', 1, [], '3');

        $this->assertSame(1, $this->summary('Uterus')['watch']);
    }

    public function test_multi_row_fruit_and_veg_sums_portions_to_help_when_five_or_more(): void
    {
        foreach ([0, 1] as $day) {
            $this->answerRows('ACT-FOOD-01', $day, [1 => 2, 2 => 3]); // 5 portions
        }
        $this->answerRows('ACT-FOOD-01', 2, [1 => 1, 2 => 2]); // 3 portions

        $this->assertSame(1, $this->summary('Heart')['helping']);
        $this->assertContains('ACT-FOOD-01', $this->codes($this->detail('Heart')['helping']));
    }

    public function test_multi_row_zero_values_do_not_match_sweet_drinks_or_smoking(): void
    {
        foreach ([0, 1, 2] as $day) {
            $this->answerRows('ACT-DRINK-02', $day, [1 => 0, 3 => 2]); // 0 milk tea, 2 plain tea
        }
        $this->answerRows('ACT-TOB-01', 0, [1 => 0, 2 => 0, 3 => 0, 4 => 0]);

        $this->assertSame(0, $this->summary('Pancreas')['watch']);
        $this->assertSame(0, $this->summary('Lungs')['watch']);
    }

    public function test_multi_row_positive_sweet_drinks_tobacco_and_sun_protection_count(): void
    {
        foreach ([0, 1, 2] as $day) {
            $this->answerRows('ACT-DRINK-02', $day, [1 => 0, 6 => 1]); // energy drink
            $this->answer('ACT-HEAT-02', $day, [3]); // hat or umbrella
        }
        $this->answerRows('ACT-TOB-01', 0, [1 => 0, 2 => 2]); // 2 cheroots

        $this->assertContains('ACT-DRINK-02', $this->codes($this->detail('Pancreas')['watch']));
        $this->assertContains('ACT-TOB-01', $this->codes($this->detail('Lungs')['watch']));
        $this->assertContains('ACT-HEAT-02', $this->codes($this->detail('Skin')['helping']));
    }

    public function test_uterus_links_side_sleep_from_28_weeks_and_nsaids_from_20_weeks(): void
    {
        $this->answer('GATE-PREG-01', 1, [1]);
        $this->answer('GATE-PREG-01B', 1, [], '16');
        $this->answer('ACT-SLEEP-04', 0, [2]); // on back, but < 28w
        $this->answer('ACT-PAIN-01', 0, [], '2'); // NSAIDs, but < 20w

        $this->assertSame(0, $this->summary('Uterus')['watch'], '16 weeks: neither 20w NSAID nor 28w back-sleeping link applies');

        $this->answer('GATE-PREG-01B', 0, [], '30'); // now 30 weeks (>= 20 and >= 28)

        $this->assertSame(2, $this->summary('Uterus')['watch']);
        $this->assertEqualsCanonicalizing(['ACT-SLEEP-04', 'ACT-PAIN-01'], $this->codes($this->detail('Uterus')['watch']));
    }
}
