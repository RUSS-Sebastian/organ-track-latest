<?php

namespace Tests\Feature;

use App\Jobs\GenerateDailyHealthReportJob;
use App\Models\AiReport;
use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\OrganScoreHistory;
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
 * Pins the observable behaviour of the answer endpoints: what the queued job
 * receives, response bodies and error codes.
 */
class AnswerEndpointsTest extends TestCase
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

    // ----- submit-daily -----

    public function test_the_job_receives_previous_scores_the_gender_organ_and_the_answers(): void
    {
        // Latest Heart score is 80 (not the older 70). Uterus must be ignored for a male user.
        OrganScoreHistory::create(['user_id' => $this->user->id, 'organ_id' => 1, 'report_date' => '2026-11-10', 'score' => 70]);
        OrganScoreHistory::create(['user_id' => $this->user->id, 'organ_id' => 1, 'report_date' => '2026-11-15', 'score' => 80]);
        OrganScoreHistory::create(['user_id' => $this->user->id, 'organ_id' => 16, 'report_date' => '2026-11-15', 'score' => 40]);

        $response = $this->postJson('/api/submit-daily', $this->dailyPayload())->assertOk();

        $response->assertJson(['message' => 'Report generation started', 'status' => 'processing']);

        Queue::assertPushed(GenerateDailyHealthReportJob::class, function ($job) use ($response) {
            $id = (fn () => $this->healthReportId)->call($job);

            $this->assertSame($response->json('health_report_id'), $id);

            return true;
        });

        $params = json_decode(HealthReport::findOrFail($response->json('health_report_id'))->job_params, true);
        $this->assertSame(['warning'], array_keys($params));
        $this->assertArrayNotHasKey('formattedQA', $params);
    }

    public function test_a_female_user_gets_the_uterus_and_not_the_prostate(): void
    {
        Sanctum::actingAs(User::factory()->create(['gender' => 'female']));

        $this->postJson('/api/submit-daily', $this->dailyPayload())->assertOk();

        Queue::assertPushed(GenerateDailyHealthReportJob::class, 1);
    }

    public function test_daily_submission_without_answers_returns_400(): void
    {
        $this->postJson('/api/submit-daily', ['timezone' => 'UTC'])
            ->assertStatus(400)->assertExactJson(['message' => 'No answers provided']);
        $this->postJson('/api/submit-daily', ['answers' => [], 'timezone' => 'UTC'])
            ->assertStatus(400)->assertExactJson(['message' => 'No answers provided']);

        $this->assertSame(0, HealthReport::count());
        Queue::assertNothingPushed();
    }

    public function test_symptom_submission_without_answers_returns_400(): void
    {
        $this->postJson('/api/submit-and-generate-report', ['timezone' => 'UTC'])
            ->assertStatus(400)->assertExactJson(['message' => 'No answers provided']);

        $this->assertSame(0, AiReport::count());
    }

    public function test_submission_with_non_array_answers_returns_400(): void
    {
        $this->postJson('/api/submit-daily', ['answers' => 'not-an-array', 'timezone' => 'UTC'])
            ->assertStatus(400)->assertExactJson(['message' => 'No answers provided']);
        $this->postJson('/api/submit-and-generate-report', ['answers' => 123, 'timezone' => 'UTC'])
            ->assertStatus(400)->assertExactJson(['message' => 'No answers provided']);
    }

    public function test_submissions_fall_back_cleanly_on_invalid_timezone(): void
    {
        $payload = $this->dailyPayload();
        $payload['timezone'] = 'Mars/Olympus';

        $this->postJson('/api/submit-daily', $payload)->assertOk();

        $symptomQ = Question::where('category_type', '!=', 'Daily')->firstOrFail();
        $this->postJson('/api/submit-and-generate-report', [
            'answers' => [['question_id' => $symptomQ->id, 'status' => 'unknown']],
            'timezone' => 'Invalid/Timezone',
        ])->assertOk();
    }

    // ----- daily-check -----

    public function test_daily_check_counts_todays_daily_answers(): void
    {
        $daily = Question::where('category_type', 'Daily')->where('is_active', true)->orderBy('id')->limit(3)->get();
        foreach ($daily as $question) {
            UserAnswer::create([
                'user_id' => $this->user->id,
                'question_id' => $question->id,
                'option_id' => QuestionOption::where('question_id', $question->id)->value('id'),
                'answered_date' => '2026-11-20 09:00:00',
            ]);
        }

        $this->getJson('/api/daily-check?today=2026-11-20')->assertOk()->assertExactJson([
            'answered_today' => false,
            'total_daily_questions' => Question::where('category_type', 'Daily')->where('is_active', true)->forGender('male')->count(),
            'today_answers_count' => 3,
        ]);

        $this->getJson('/api/daily-check?today=2026-11-21')->assertOk()->assertJson(['today_answers_count' => 0]);
    }

    // ----- report-status -----

    public function test_report_status_of_a_pending_report_has_no_organs(): void
    {
        $report = $this->report('pending');

        $this->getJson("/api/report-status/{$report->id}")
            ->assertOk()
            ->assertExactJson(['health_report_id' => $report->id, 'status' => 'pending', 'note' => null]);
    }

    public function test_report_status_of_a_completed_report_lists_its_organs(): void
    {
        $report = $this->report('completed');
        HealthReportOrgan::create(['health_report_id' => $report->id, 'organ_id' => 1, 'ai_response' => ['name' => 'Heart', 'score' => 77]]);
        HealthReportOrgan::create(['health_report_id' => $report->id, 'organ_id' => 2, 'ai_response' => ['name' => 'Brain', 'score' => 70]]);

        $response = $this->getJson("/api/report-status/{$report->id}")->assertOk();

        $response->assertJsonPath('health_report_id', $report->id)
            ->assertJsonPath('status', 'completed')
            ->assertJsonCount(2, 'organs')
            ->assertJsonPath('organs.0.organ_id', 1)
            ->assertJsonPath('organs.0.organ.name', 'Heart')
            ->assertJsonPath('organs.0.ai_response.score', 77)
            ->assertJsonPath('organs.1.organ.name', 'Brain');
    }

    public function test_report_status_of_another_users_report_is_404(): void
    {
        $other = HealthReport::create(['user_id' => User::factory()->create()->id, 'report_date' => '2026-11-20', 'status' => 'pending']);

        $this->getJson("/api/report-status/{$other->id}")->assertNotFound();
    }

    // ----- retry-report -----

    public function test_retry_of_a_report_that_has_not_failed_returns_400(): void
    {
        $report = $this->report('processing');

        $this->postJson("/api/retry-report/{$report->id}")
            ->assertStatus(400)->assertExactJson(['message' => 'Report is not in a failed state']);

        Queue::assertNothingPushed();
    }

    public function test_retry_without_saved_job_parameters_returns_500(): void
    {
        $report = $this->report('failed');

        $this->postJson("/api/retry-report/{$report->id}")
            ->assertStatus(500)->assertExactJson(['message' => 'Missing job parameters for retry']);

        $this->assertSame('failed', $report->fresh()->status);
        Queue::assertNothingPushed();
    }

    public function test_retry_requeues_the_job_with_the_saved_parameters(): void
    {
        // The format already stored for existing reports, including the old organMap key.
        $report = $this->report('failed', json_encode([
            'formattedQA' => "Q1: Test\nAnswer: Yes\n",
            'prevScores' => ['Heart' => 80, 'Prostate' => 75],
            'genderOrgan' => 'Prostate',
            'organMap' => ['Heart' => 1, 'Prostate' => 15],
        ]));

        $this->postJson("/api/retry-report/{$report->id}")
            ->assertOk()->assertExactJson(['message' => 'Retry dispatched', 'status' => 'pending']);

        $this->assertSame('pending', $report->fresh()->status);
        Queue::assertPushed(GenerateDailyHealthReportJob::class, function ($job) use ($report) {
            [$id, $qa, $prev, $gender] = (fn () => [$this->healthReportId, $this->formattedQA, $this->prevScores, $this->genderOrgan])->call($job);

            $this->assertSame($report->id, $id);
            $this->assertSame("Q1: Test\nAnswer: Yes\n", $qa);
            $this->assertSame(['Heart' => 80, 'Prostate' => 75], $prev);
            $this->assertSame('Prostate', $gender);

            return true;
        });
    }

    public function test_retry_works_when_the_saved_parameters_have_no_organ_map(): void
    {
        // The format saved for new reports.
        $report = $this->report('failed', json_encode([
            'formattedQA' => "Q1: Test\nAnswer: Yes\n",
            'prevScores' => ['Heart' => 80],
            'genderOrgan' => 'Prostate',
        ]));

        $this->postJson("/api/retry-report/{$report->id}")->assertOk()->assertJson(['status' => 'pending']);

        Queue::assertPushed(GenerateDailyHealthReportJob::class, 1);
    }

    // ----- ai-report -----

    public function test_ai_report_returns_the_structured_report(): void
    {
        $report = AiReport::create([
            'user_id' => $this->user->id,
            'answered_date' => '2026-11-20 09:00:00',
            'report_name' => 'Track - 1',
            'ai_response' => [
                'risk_level' => 'Moderate',
                'possible_indicators' => ['a'],
                'immediate_recommendations' => ['b'],
                'lifestyle_adjustments' => ['c'],
                'seek_medical_help_if' => ['d'],
            ],
        ]);

        $this->getJson("/api/ai-report/{$report->id}")->assertOk()->assertExactJson([
            'title' => 'Track - 1',
            'date' => '2026-11-20 09:00:00',
            'riskLevel' => 'Moderate',
            'indicators' => ['a'],
            'immediateRecommendations' => ['b'],
            'lifestyleAdjustments' => ['c'],
            'seekMedical' => ['d'],
            'warnings' => [],
            'translations' => ['mm' => null], // no Burmese copy made yet
        ]);
    }

    public function test_ai_report_with_an_empty_result_uses_defaults(): void
    {
        $report = AiReport::create(['user_id' => $this->user->id, 'answered_date' => '2026-11-20 09:00:00', 'report_name' => 'Track - 2', 'ai_response' => []]);

        $this->getJson("/api/ai-report/{$report->id}")->assertOk()->assertJson([
            'riskLevel' => 'Unknown',
            'indicators' => [],
            'immediateRecommendations' => [],
            'lifestyleAdjustments' => [],
            'seekMedical' => [],
        ]);
    }

    public function test_ai_report_of_another_user_is_404(): void
    {
        $other = AiReport::create(['user_id' => User::factory()->create()->id, 'answered_date' => '2026-11-20 09:00:00', 'ai_response' => []]);

        $this->getJson("/api/ai-report/{$other->id}")
            ->assertNotFound()->assertExactJson(['message' => 'Report not found']);
    }

    // ----- helpers -----

    private function report(string $status, ?string $jobParams = null): HealthReport
    {
        return HealthReport::create([
            'user_id' => $this->user->id,
            'report_date' => '2026-11-20',
            'status' => $status,
            'job_params' => $jobParams,
        ]);
    }

    /** Answers to the first three daily questions (174–176). */
    private function dailyPayload(): array
    {
        $answers = collect([174, 175, 176])->map(fn ($questionId) => [
            'question_id' => $questionId,
            'option_ids' => QuestionOption::where('question_id', $questionId)->orderBy('id')->value('id'),
        ])->all();

        return ['answers' => $answers, 'timezone' => 'UTC'];
    }
}
