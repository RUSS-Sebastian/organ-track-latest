<?php

namespace Tests\Feature;

use App\Jobs\GenerateDailyHealthReportJob;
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

class DailySubmissionTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed([OrganSeeder::class, QuestionSeeder::class]);
        Queue::fake();

        $this->user = User::factory()->create(['gender' => 'male']);
        Sanctum::actingAs($this->user);
    }

    public function test_first_submission_saves_answers_and_queues_the_report(): void
    {
        $response = $this->postJson('/api/submit-daily', $this->payload());

        $response->assertOk()->assertJsonStructure(['health_report_id']);
        $this->assertSame(3, UserAnswer::where('user_id', $this->user->id)->count());
        $this->assertSame('pending', HealthReport::findOrFail($response->json('health_report_id'))->status);
        Queue::assertPushed(GenerateDailyHealthReportJob::class, 1);
    }

    public function test_second_submission_on_the_same_day_returns_409_and_saves_nothing(): void
    {
        $first = $this->postJson('/api/submit-daily', $this->payload())->assertOk();

        $second = $this->postJson('/api/submit-daily', $this->payload());

        $second->assertStatus(409)->assertJson([
            'code' => 'already_submitted',
            'health_report_id' => $first->json('health_report_id'),
            'status' => 'pending',
        ]);
        $this->assertSame(3, UserAnswer::where('user_id', $this->user->id)->count());
        $this->assertSame(1, HealthReport::where('user_id', $this->user->id)->count());
        Queue::assertPushed(GenerateDailyHealthReportJob::class, 1);
    }

    public function test_retry_requeues_a_failed_report(): void
    {
        $reportId = $this->postJson('/api/submit-daily', $this->payload())->json('health_report_id');
        HealthReport::whereKey($reportId)->update(['status' => 'failed']);

        $this->postJson("/api/retry-report/{$reportId}")->assertOk()->assertJson(['status' => 'pending']);

        Queue::assertPushed(GenerateDailyHealthReportJob::class, 2);
    }

    public function test_multiple_choice_answer_saves_one_row_per_option(): void
    {
        $question = Question::create([
            'category_type' => 'Daily', 'gender' => 'common', 'question_type' => 'multiple',
            'question_text_en' => 'Which of these?', 'question_text_mm' => 'x', 'is_active' => true,
        ]);
        $ids = collect(['Alpha', 'Beta', 'Gamma'])->map(fn ($t) => QuestionOption::create([
            'question_id' => $question->id, 'option_text_en' => $t, 'option_text_mm' => $t, 'score' => 0, 'is_active' => true,
        ])->id);

        $response = $this->postJson('/api/submit-daily', [
            'answers' => [['question_id' => $question->id, 'option_ids' => [$ids[0], $ids[1]]]],
            'timezone' => 'UTC',
        ])->assertOk();

        $this->assertEqualsCanonicalizing(
            [$ids[0], $ids[1]],
            UserAnswer::where('question_id', $question->id)->pluck('option_id')->all()
        );
        $qa = json_decode(HealthReport::findOrFail($response->json('health_report_id'))->job_params, true)['formattedQA'];
        $this->assertStringContainsString('Alpha, Beta', $qa);
        $this->assertStringNotContainsString('Gamma', $qa);
    }

    public function test_single_choice_answer_still_saves_one_row(): void
    {
        $this->postJson('/api/submit-daily', $this->payload())->assertOk();

        $this->assertSame(1, UserAnswer::where('user_id', $this->user->id)->where('question_id', 174)->count());
    }

    /** Answers to the first three daily questions (174–176). */
    private function payload(): array
    {
        $answers = collect([174, 175, 176])->map(fn ($questionId) => [
            'question_id' => $questionId,
            'option_ids' => QuestionOption::where('question_id', $questionId)->orderBy('id')->value('id'),
        ])->all();

        return ['answers' => $answers, 'timezone' => 'UTC'];
    }
}
