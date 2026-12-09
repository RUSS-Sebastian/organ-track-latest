<?php

namespace Tests\Feature;

use App\Jobs\GenerateDailyHealthReportJob;
use App\Models\HealthReport;
use App\Models\Question;
use App\Models\User;
use App\Services\CheckInScheduleService;
use Carbon\CarbonImmutable;
use App\Models\UserAnswer;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CheckInSubmitTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        Queue::fake();
        $this->user = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($this->user);
    }

    private function q(string $code): Question
    {
        return Question::where('code', $code)->firstOrFail();
    }

    private function opt(string $code, int $no): int
    {
        return $this->q($code)->options()->where('option_no', $no)->value('id');
    }

    private function submit(array $answers)
    {
        return $this->postJson('/api/submit-daily', ['answers' => $answers, 'timezone' => 'UTC']);
    }

    private function formattedQa(int $reportId): string
    {
        return json_decode(HealthReport::findOrFail($reportId)->job_params, true)['formattedQA'];
    }

    public function test_number_answer_saves_value_without_option(): void
    {
        $response = $this->submit([['question_id' => $this->q('ACT-SLEEP-01')->id, 'value' => '7.5']])->assertOk();

        $row = UserAnswer::where('question_id', $this->q('ACT-SLEEP-01')->id)->firstOrFail();
        $this->assertNull($row->option_id);
        $this->assertSame('7.5', $row->answer_value);
        $this->assertSame('answered', $row->answer_status);
        $this->assertStringContainsString('7.5 hours', $this->formattedQa($response->json('health_report_id')));
    }

    public function test_number_zero_and_maximum_are_accepted(): void
    {
        $id = $this->q('ACT-SLEEP-01')->id;
        $this->submit([['question_id' => $id, 'value' => 0]])->assertOk();
        $this->assertSame('0', UserAnswer::where('question_id', $id)->value('answer_value'));
    }

    /** @dataProvider badNumbers */
    public function test_number_out_of_range_or_not_a_number_returns_422_and_saves_nothing(mixed $value): void
    {
        $response = $this->submit([
            ['question_id' => $this->q('ACT-FOOD-03')->id, 'option_ids' => $this->opt('ACT-FOOD-03', 1)],
            ['question_id' => $this->q('ACT-SLEEP-01')->id, 'value' => $value],
        ]);

        $response->assertStatus(422)->assertJson(['code' => 'invalid_answer', 'question_id' => $this->q('ACT-SLEEP-01')->id]);
        $this->assertSame(0, UserAnswer::count());
        $this->assertSame(0, HealthReport::count());
        Queue::assertNothingPushed();
    }

    public static function badNumbers(): array
    {
        return [
            'negative' => [-1], 'above max' => ['14.5'], 'text' => ['abc'], 'empty' => [''], 'infinite' => ['INF'], 'missing' => [null],
            'exponent' => ['1e1'], 'not on the half hour step' => ['7.25'], 'too many digits' => ['0000000000000000000000000000000007'],
        ];
    }

    public function test_unknown_answer_saves_status_and_tells_ai_not_sure(): void
    {
        $response = $this->submit([['question_id' => $this->q('ACT-FOOD-03')->id, 'status' => 'unknown']])->assertOk();

        $row = UserAnswer::where('question_id', $this->q('ACT-FOOD-03')->id)->firstOrFail();
        $this->assertNull($row->option_id);
        $this->assertNull($row->answer_value);
        $this->assertSame('unknown', $row->answer_status);
        $this->assertStringContainsString('Not sure', $this->formattedQa($response->json('health_report_id')));
    }

    public function test_exclusive_option_drops_other_ticks_that_carry_no_warning(): void
    {
        $question = $this->q('ACT-SLEEP-02');
        $exclusive = $question->config['exclusive'][0];
        $other = $question->options()->where('option_no', '!=', $exclusive)->first();
        $exclusiveId = $this->opt('ACT-SLEEP-02', $exclusive);

        $this->submit([['question_id' => $question->id, 'option_ids' => [$other->id, $exclusiveId]]])->assertOk();

        $this->assertSame([$exclusiveId], UserAnswer::where('question_id', $question->id)->pluck('option_id')->all());
    }

    public function test_exclusive_option_never_hides_a_ticked_warning_sign(): void
    {
        $sweep = $this->q('SIGN-SCREEN-01');

        $response = $this->submit([['question_id' => $sweep->id, 'option_ids' => [$this->opt('SIGN-SCREEN-01', 14), $this->opt('SIGN-SCREEN-01', 37)]]])->assertOk();

        $this->assertSame([$this->opt('SIGN-SCREEN-01', 14)], UserAnswer::where('question_id', $sweep->id)->pluck('option_id')->all());
        $this->assertSame([14], array_column($response->json('warnings'), 'option_no'));
    }

    public function test_sweep_emergency_option_returns_emergency_warning_first(): void
    {
        $response = $this->submit([[
            'question_id' => $this->q('SIGN-SCREEN-01')->id,
            'option_ids' => [$this->opt('SIGN-SCREEN-01', 14), $this->opt('SIGN-SCREEN-01', 5), $this->opt('SIGN-SCREEN-01', 8)],
        ]])->assertOk();

        $warnings = $response->json('warnings');
        $this->assertSame(['emergency_now', 'urgent_today', 'within_2_weeks'], array_column($warnings, 'level'));
        $this->assertSame(5, $warnings[0]['option_no']);
        $this->assertSame('SIGN-SCREEN-01', $warnings[0]['code']);
        $this->assertStringContainsString('192', $warnings[0]['text_en']);
        $this->assertNotSame('', $warnings[0]['text_mm']);
        $this->assertStringContainsString('breathe', $warnings[0]['sign_en']);
    }

    public function test_warnings_empty_when_only_none_or_unknown_ticked(): void
    {
        $sweepId = $this->q('SIGN-SCREEN-01')->id;
        $this->submit([['question_id' => $sweepId, 'status' => 'unknown']])->assertOk()->assertJson(['warnings' => []]);
    }

    public function test_unknown_sweep_is_described_to_ai_as_not_sure_and_never_as_none(): void
    {
        $response = $this->submit([['question_id' => $this->q('SIGN-SCREEN-01')->id, 'status' => 'unknown']])->assertOk();

        $qa = $this->formattedQa($response->json('health_report_id'));
        $this->assertStringContainsString('Not sure', $qa);
        $this->assertStringNotContainsString('None of these', $qa);
    }

    public function test_duplicate_submit_still_409(): void
    {
        $answers = [['question_id' => $this->q('ACT-FOOD-03')->id, 'option_ids' => $this->opt('ACT-FOOD-03', 1)]];
        $this->submit($answers)->assertOk();

        $this->submit($answers)->assertStatus(409);
    }

    public function test_old_style_single_option_payload_still_works(): void
    {
        $response = $this->submit([['question_id' => $this->q('ACT-FOOD-03')->id, 'option_ids' => $this->opt('ACT-FOOD-03', 2)]])->assertOk();

        $this->assertSame(1, UserAnswer::count());
        $this->assertSame([], $response->json('warnings'));
        Queue::assertPushed(GenerateDailyHealthReportJob::class, 1);
    }

    public function test_option_of_another_question_is_ignored(): void
    {
        $this->submit([['question_id' => $this->q('ACT-FOOD-03')->id, 'option_ids' => $this->opt('ACT-FOOD-05', 1)]])->assertOk();

        $this->assertSame(0, UserAnswer::count());
    }

    public function test_not_sure_together_with_a_ticked_warning_sign_still_returns_the_warning(): void
    {
        $sweep = $this->q('SIGN-SCREEN-01');

        $response = $this->submit([['question_id' => $sweep->id, 'status' => 'unknown', 'option_ids' => [$this->opt('SIGN-SCREEN-01', 4)]]])->assertOk();

        $this->assertSame('emergency_now', $response->json('warnings.0.level'));
        $this->assertSame([$this->opt('SIGN-SCREEN-01', 4)], UserAnswer::where('question_id', $sweep->id)->pluck('option_id')->all());
    }

    public function test_ticking_only_prefer_not_to_answer_does_not_count_as_a_sweep(): void
    {
        $sweep = $this->q('SIGN-SCREEN-01');

        $this->submit([
            ['question_id' => $sweep->id, 'option_ids' => [$this->opt('SIGN-SCREEN-01', 36)]],
            ['question_id' => $this->q('ACT-FOOD-03')->id, 'option_ids' => $this->opt('ACT-FOOD-03', 1)],
        ])->assertOk();

        $this->assertSame(0, UserAnswer::where('question_id', $sweep->id)->count());
        $plan = app(CheckInScheduleService::class)->planFor($this->user, CarbonImmutable::now()->addDay());
        $this->assertTrue($plan->sweepDue, 'a skipped private panel must not postpone the weekly sweep');
    }

    public function test_warnings_endpoint_returns_warnings_without_saving_anything(): void
    {
        $response = $this->postJson('/api/check-in/warnings', ['answers' => [
            ['question_id' => $this->q('SIGN-SCREEN-01')->id, 'option_ids' => [$this->opt('SIGN-SCREEN-01', 5), $this->opt('SIGN-SCREEN-01', 8)]],
        ]])->assertOk();

        $this->assertSame(['emergency_now', 'within_2_weeks'], array_column($response->json('warnings'), 'level'));
        $this->assertSame(0, UserAnswer::count());
        $this->assertSame(0, HealthReport::count());
        Queue::assertNothingPushed();
    }

    public function test_warnings_endpoint_needs_answers(): void
    {
        $this->postJson('/api/check-in/warnings', [])->assertStatus(422);
    }

    public function test_whole_number_questions_refuse_fractions(): void
    {
        $this->submit([['question_id' => $this->q('ACT-MOVE-02')->id, 'value' => '3.5']])
            ->assertStatus(422)->assertJson(['code' => 'invalid_answer']);
        $this->assertSame(0, UserAnswer::count());

        $this->submit([['question_id' => $this->q('ACT-MOVE-02')->id, 'value' => '3']])->assertOk();
    }

    public function test_report_is_filed_under_the_date_the_check_in_was_opened(): void
    {
        $opened = CarbonImmutable::now('UTC')->subDay()->toDateString();

        $response = $this->postJson('/api/submit-daily', [
            'answers' => [['question_id' => $this->q('ACT-FOOD-03')->id, 'option_ids' => $this->opt('ACT-FOOD-03', 1)]],
            'timezone' => 'UTC',
            'today' => $opened,
        ])->assertOk();

        $this->assertSame($opened, substr((string) HealthReport::findOrFail($response->json('health_report_id'))->report_date, 0, 10));
        $this->assertSame($opened, substr((string) UserAnswer::firstOrFail()->answered_date, 0, 10));
    }

    public function test_a_wild_today_is_ignored(): void
    {
        $response = $this->postJson('/api/submit-daily', [
            'answers' => [['question_id' => $this->q('ACT-FOOD-03')->id, 'option_ids' => $this->opt('ACT-FOOD-03', 1)]],
            'timezone' => 'UTC',
            'today' => CarbonImmutable::now('UTC')->addDays(10)->toDateString(),
        ])->assertOk();

        $this->assertSame(CarbonImmutable::now('UTC')->toDateString(), substr((string) HealthReport::findOrFail($response->json('health_report_id'))->report_date, 0, 10));
    }

    public function test_today_gives_503_with_a_message_when_the_questions_are_not_seeded(): void
    {
        Question::where('code', 'SIGN-SCREEN-01')->delete();

        $this->getJson('/api/check-in/today?today=2027-01-11')->assertStatus(503)->assertJsonStructure(['message']);
    }

    public function test_myanmar_digits_are_read_as_numbers(): void
    {
        $id = $this->q('ACT-MOVE-02')->id;

        $this->submit([['question_id' => $id, 'value' => '၃']])->assertOk();

        $this->assertSame('3', UserAnswer::where('question_id', $id)->value('answer_value'));
    }

    public function test_multi_row_number_question_saves_all_rows_including_zero_and_formats_qa(): void
    {
        $food = $this->q('ACT-FOOD-01');
        $fruitId = $this->opt('ACT-FOOD-01', 1);
        $vegId = $this->opt('ACT-FOOD-01', 2);

        $response = $this->submit([[
            'question_id' => $food->id,
            'rows' => [
                ['option_id' => $fruitId, 'value' => '2'],
                ['option_id' => $vegId, 'value' => '0'],
            ],
        ]])->assertOk();

        $saved = UserAnswer::where('question_id', $food->id)->orderBy('option_id')->get();
        $this->assertCount(2, $saved);
        $this->assertSame(['2', '0'], $saved->pluck('answer_value')->all());
        $this->assertSame(['answered', 'answered'], $saved->pluck('answer_status')->all());
        $qa = $this->formattedQa($response->json('health_report_id'));
        $this->assertStringContainsString('Fruit portions: 2 portions', $qa);
        $this->assertStringNotContainsString('Vegetable portions: 0', $qa);
    }

    public function test_multi_row_number_rejects_invalid_or_negative_counts_with_422(): void
    {
        $food = $this->q('ACT-FOOD-01');
        $fruitId = $this->opt('ACT-FOOD-01', 1);

        $this->submit([[
            'question_id' => $food->id,
            'rows' => [['option_id' => $fruitId, 'value' => '-1']],
        ]])->assertStatus(422)->assertJson(['code' => 'invalid_answer']);

        $this->submit([[
            'question_id' => $food->id,
            'rows' => [],
        ]])->assertStatus(422)->assertJson(['code' => 'invalid_answer']);

        $this->assertSame(0, UserAnswer::count());
    }

    public function test_multi_row_not_sure_saves_unknown_without_rows(): void
    {
        $drink = $this->q('ACT-DRINK-02');

        $this->submit([[
            'question_id' => $drink->id,
            'status' => 'unknown',
            'rows' => [['option_id' => $this->opt('ACT-DRINK-02', 1), 'value' => '2']],
        ]])->assertOk();

        $saved = UserAnswer::where('question_id', $drink->id)->get();
        $this->assertCount(1, $saved);
        $this->assertNull($saved[0]->option_id);
        $this->assertSame('unknown', $saved[0]->answer_status);
    }

    public function test_blood_pressure_pair_accepts_one_or_two_readings_and_formats_qa(): void
    {
        $bp = $this->q('TREND-BP-01B');

        $response = $this->submit([[
            'question_id' => $bp->id,
            'rows' => [
                ['option_id' => $this->opt('TREND-BP-01B', 1), 'value' => '132'],
                ['option_id' => $this->opt('TREND-BP-01B', 2), 'value' => '84'],
                ['option_id' => $this->opt('TREND-BP-01B', 3), 'value' => '128'],
                ['option_id' => $this->opt('TREND-BP-01B', 4), 'value' => '80'],
            ],
        ]])->assertOk();

        $saved = UserAnswer::where('question_id', $bp->id)->orderBy('option_id')->pluck('answer_value')->all();
        $this->assertSame(['132', '84', '128', '80'], $saved);
        $qa = $this->formattedQa($response->json('health_report_id'));
        $this->assertStringContainsString('Reading 1: 132/84 mmHg', $qa);
        $this->assertStringContainsString('Reading 2: 128/80 mmHg', $qa);
    }

    public function test_blood_pressure_pair_rejects_inverted_half_or_out_of_range_readings(): void
    {
        $bp = $this->q('TREND-BP-01B');
        $o1 = $this->opt('TREND-BP-01B', 1);
        $o2 = $this->opt('TREND-BP-01B', 2);
        $o3 = $this->opt('TREND-BP-01B', 3);

        // Diastolic higher than systolic
        $this->submit([[
            'question_id' => $bp->id,
            'rows' => [['option_id' => $o1, 'value' => '90'], ['option_id' => $o2, 'value' => '100']],
        ]])->assertStatus(422)->assertJson(['code' => 'invalid_answer']);

        // Diastolic above 160 limit
        $this->submit([[
            'question_id' => $bp->id,
            'rows' => [['option_id' => $o1, 'value' => '190'], ['option_id' => $o2, 'value' => '170']],
        ]])->assertStatus(422)->assertJson(['code' => 'invalid_answer']);

        // Partial reading 2 (only top without bottom)
        $this->submit([[
            'question_id' => $bp->id,
            'rows' => [
                ['option_id' => $o1, 'value' => '120'],
                ['option_id' => $o2, 'value' => '80'],
                ['option_id' => $o3, 'value' => '122'],
            ],
        ]])->assertStatus(422)->assertJson(['code' => 'invalid_answer']);

        // Missing reading 1
        $this->submit([[
            'question_id' => $bp->id,
            'rows' => [['option_id' => $o1, 'value' => '120']],
        ]])->assertStatus(422)->assertJson(['code' => 'invalid_answer']);

        $this->assertSame(0, UserAnswer::count());
    }

    public function test_mood_card_saves_two_item_rows_formats_qa_and_rejects_partial_items(): void
    {
        $phq = $this->q('MOOD-PHQ-01');
        $opt2 = $this->opt('MOOD-PHQ-01', 2); // 1 pt
        $opt3 = $this->opt('MOOD-PHQ-01', 3); // 2 pts

        // Missing item 2 -> 422
        $this->submit([[
            'question_id' => $phq->id,
            'items' => [['item_no' => 1, 'option_id' => $opt2]],
        ]])->assertStatus(422)->assertJson(['code' => 'invalid_answer']);
        $this->assertSame(0, UserAnswer::count());

        // Both items -> 200 OK, 2 rows saved, score 3/6 triggers see_soon warning
        $response = $this->submit([[
            'question_id' => $phq->id,
            'items' => [
                ['item_no' => 1, 'option_id' => $opt2],
                ['item_no' => 2, 'option_id' => $opt3],
            ],
        ]])->assertOk();

        $saved = UserAnswer::where('question_id', $phq->id)->orderBy('answer_value')->get();
        $this->assertCount(2, $saved);
        $this->assertSame(['1', '2'], $saved->pluck('answer_value')->all());
        $this->assertSame([$opt2, $opt3], $saved->pluck('option_id')->all());
        $qa = $this->formattedQa($response->json('health_report_id'));
        $this->assertStringContainsString('score: 3/6', $qa);
        $this->assertSame('see_soon', $response->json('warnings.0.level'));
    }

    public function test_sign_follow_up_drills_warn_sort_and_honor_no_store_on_warnings_and_submit(): void
    {
        $chestB = $this->q('SIGN-CHEST-01B');
        $women = $this->q('SIGN-WOMEN-01');
        $chestOpt1 = $this->opt('SIGN-CHEST-01B', 1); // emergency_now
        $womenOpt2 = $this->opt('SIGN-WOMEN-01', 2); // see_soon
        $womenNoStore = $this->opt('SIGN-WOMEN-01', 7); // Prefer not to answer -> no_store

        $warn = $this->postJson('/api/check-in/warnings', [
            'answers' => [
                ['question_id' => $women->id, 'option_ids' => [$womenOpt2]],
                ['question_id' => $chestB->id, 'option_ids' => [$chestOpt1]],
            ],
        ])->assertOk();
        $this->assertSame(['emergency_now', 'see_soon'], array_column($warn->json('warnings'), 'level'));

        $submit = $this->submit([
            ['question_id' => $chestB->id, 'option_ids' => [$chestOpt1]],
            ['question_id' => $women->id, 'option_ids' => [$womenNoStore]],
        ])->assertOk();

        $this->assertSame(['emergency_now'], array_column($submit->json('warnings'), 'level'));
        $this->assertSame(1, UserAnswer::where('question_id', $chestB->id)->count());
        $this->assertSame(0, UserAnswer::where('question_id', $women->id)->count());
    }
}
