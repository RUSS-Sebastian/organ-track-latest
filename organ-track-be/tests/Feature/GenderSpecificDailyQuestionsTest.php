<?php

namespace Tests\Feature;

use App\Models\HealthReport;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\User;
use App\Models\UserAnswer;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Men are asked only common and men's daily questions, women only common and
 * women's: listing, counting "done today" and accepting answers.
 */
class GenderSpecificDailyQuestionsTest extends TestCase
{
    use RefreshDatabase;

    private const TODAY = '2026-11-23';

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed([OrganSeeder::class, QuestionSeeder::class]);
        Queue::fake();
    }

    private function actAs(string $gender): User
    {
        $user = User::factory()->create(['gender' => $gender]);
        Sanctum::actingAs($user);

        return $user;
    }

    /** Ids of the active daily questions that apply to this gender. */
    private function applicableIds(string $gender): array
    {
        return Question::where('category_type', 'Daily')->where('is_active', true)
            ->forGender($gender)->orderBy('id')->pluck('id')->all();
    }

    /** Saves today's answer (first option) to each question for the user. */
    private function answer(User $user, array $questionIds): void
    {
        foreach ($questionIds as $questionId) {
            UserAnswer::create([
                'user_id' => $user->id,
                'question_id' => $questionId,
                'option_id' => QuestionOption::where('question_id', $questionId)->orderBy('id')->value('id'),
                'answered_date' => self::TODAY . ' 09:00:00',
            ]);
        }
    }

    private function check(): \Illuminate\Testing\TestResponse
    {
        return $this->getJson('/api/daily-check?today=' . self::TODAY)->assertOk();
    }

    // ----- listing -----

    public function test_a_male_user_gets_the_59_questions_that_apply(): void
    {
        $this->actAs('male');

        $ids = collect($this->getJson('/api/daily-questions')->assertOk()->json('questions'))->pluck('id');

        $this->assertCount(59, $ids);
        $this->assertTrue($ids->contains(235));
        $this->assertSame([], array_intersect([208, 214, 216], $ids->all()));
    }

    public function test_a_female_user_gets_the_61_questions_that_apply(): void
    {
        $this->actAs('female');

        $ids = collect($this->getJson('/api/daily-questions')->assertOk()->json('questions'))->pluck('id');

        $this->assertCount(61, $ids);
        $this->assertSame([208, 214, 216], $ids->intersect([208, 214, 216])->sort()->values()->all());
        $this->assertFalse($ids->contains(235));
    }

    public function test_the_i_am_male_options_are_never_sent(): void
    {
        $this->actAs('female');

        $questions = collect($this->getJson('/api/daily-questions')->assertOk()->json('questions'))->keyBy('id');
        $optionIds = fn (int $questionId) => collect($questions[$questionId]['options'])->pluck('id')->sort()->values()->all();

        $this->assertSame([646, 647, 648], $optionIds(208));
        $this->assertSame([665, 666], $optionIds(214));
        $this->assertSame([669, 670, 671], $optionIds(216));
    }

    public function test_symptom_questions_still_return_all_their_options(): void
    {
        $this->actAs('male');

        $questions = $this->getJson('/api/organs/1')->assertOk()->json('questions');

        $returned = collect($questions)->sum(fn ($q) => count($q['options']));
        $stored = QuestionOption::whereIn('question_id', collect($questions)->pluck('id'))->count();

        $this->assertGreaterThan(0, $returned);
        $this->assertSame($stored, $returned);
    }

    // ----- submitting -----

    /** Posts the given [questionId => optionId] answers as the daily check-in. */
    private function submit(array $answers): \Illuminate\Testing\TestResponse
    {
        $payload = collect($answers)->map(fn ($optionId, $questionId) => [
            'question_id' => $questionId,
            'option_ids' => $optionId,
        ])->values()->all();

        return $this->postJson('/api/submit-daily', ['answers' => $payload, 'timezone' => 'UTC']);
    }

    private function firstOption(int $questionId): int
    {
        return QuestionOption::where('question_id', $questionId)->orderBy('id')->value('id');
    }

    /** The question text sent to the AI for the user's only report. */
    private function textSentToAi(): string
    {
        // job_params is stored as a JSON string (the model has no cast).
        return json_decode(HealthReport::firstOrFail()->job_params, true)['formattedQA'];
    }

    public function test_answers_to_the_other_genders_questions_are_dropped(): void
    {
        $user = $this->actAs('male');

        $this->submit([174 => $this->firstOption(174), 208 => 646])->assertOk();

        $this->assertSame([174], UserAnswer::where('user_id', $user->id)->pluck('question_id')->all());
        $this->assertStringNotContainsString('front to back', $this->textSentToAi());
    }

    public function test_a_womans_own_question_is_saved_and_sent(): void
    {
        $user = $this->actAs('female');

        $this->submit([174 => $this->firstOption(174), 208 => 646])->assertOk();

        $this->assertEqualsCanonicalizing([174, 208], UserAnswer::where('user_id', $user->id)->pluck('question_id')->all());
        $this->assertStringContainsString('front to back', $this->textSentToAi());
    }

    public function test_a_switched_off_option_is_dropped(): void
    {
        $user = $this->actAs('female');

        $this->submit([174 => $this->firstOption(174), 208 => 748])->assertOk();

        $this->assertSame([174], UserAnswer::where('user_id', $user->id)->pluck('question_id')->all());
        $this->assertStringNotContainsString('I am Male', $this->textSentToAi());
    }

    public function test_an_inactive_question_is_dropped(): void
    {
        $user = $this->actAs('male');
        Question::whereKey(175)->update(['is_active' => false]);

        $this->submit([174 => $this->firstOption(174), 175 => $this->firstOption(175)])->assertOk();

        $this->assertSame([174], UserAnswer::where('user_id', $user->id)->pluck('question_id')->all());
    }

    // ----- done today -----

    public function test_daily_check_total_follows_the_users_gender(): void
    {
        $this->actAs('male');
        $this->check()->assertJsonPath('total_daily_questions', 59);

        $this->actAs('female');
        $this->check()->assertJsonPath('total_daily_questions', 61);
    }

    public function test_a_male_user_who_answers_all_59_is_done(): void
    {
        $user = $this->actAs('male');
        $ids = $this->applicableIds('male');

        $this->answer($user, array_slice($ids, 0, 58));
        $this->check()->assertJsonPath('today_answers_count', 58)->assertJsonPath('answered_today', false);

        $this->answer($user, array_slice($ids, 58));
        $this->check()->assertJsonPath('today_answers_count', 59)->assertJsonPath('answered_today', true);
    }

    public function test_a_female_user_with_59_answers_is_not_done(): void
    {
        $user = $this->actAs('female');

        $this->answer($user, array_slice($this->applicableIds('female'), 0, 59));

        $this->check()
            ->assertJsonPath('total_daily_questions', 61)
            ->assertJsonPath('today_answers_count', 59)
            ->assertJsonPath('answered_today', false);
    }

    public function test_a_user_with_todays_report_is_done_even_after_switching_gender(): void
    {
        $user = $this->actAs('female');
        $this->answer($user, $this->applicableIds('female'));
        HealthReport::create(['user_id' => $user->id, 'report_date' => self::TODAY, 'status' => 'completed']);

        $user->update(['gender' => 'male']);

        // Counts stay per gender (58 of 59), but today's report already exists.
        $this->check()
            ->assertJsonPath('today_answers_count', 58)
            ->assertJsonPath('answered_today', true);
    }

    public function test_a_report_from_another_day_does_not_make_today_done(): void
    {
        $user = $this->actAs('male');
        HealthReport::create(['user_id' => $user->id, 'report_date' => '2026-11-22', 'status' => 'completed']);

        $this->check()->assertJsonPath('answered_today', false);
    }

    public function test_switching_gender_after_answering_counts_only_applicable_answers(): void
    {
        $user = $this->actAs('female');
        $this->answer($user, $this->applicableIds('female'));

        $user->update(['gender' => 'male']);

        // 58 common answers count; the three women-only answers do not.
        $this->check()
            ->assertJsonPath('total_daily_questions', 59)
            ->assertJsonPath('today_answers_count', 58)
            ->assertJsonPath('answered_today', false);
    }
}
