<?php

namespace Tests\Feature;

use App\Models\AiReport;
use App\Models\QuestionOption;
use App\Models\User;
use App\Models\UserAnswer;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SymptomReportTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed([OrganSeeder::class, QuestionSeeder::class]);
        config(['services.openrouter.api_key' => 'test-key']);
        Http::preventStrayRequests();

        $this->user = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($this->user);
    }

    public function test_symptom_answers_create_a_named_report_with_the_ai_result(): void
    {
        $aiResult = [
            'risk_level' => 'Moderate',
            'possible_indicators' => ['mild chest discomfort'],
            'immediate_recommendations' => ['rest'],
            'lifestyle_adjustments' => ['walk daily'],
            'seek_medical_help_if' => ['pain gets worse'],
        ];
        Http::fake(['*' => Http::response(['choices' => [['message' => ['content' => json_encode($aiResult)]]]])]);

        $response = $this->postJson('/api/submit-and-generate-report', $this->payload([1, 2]));

        $reportId = $response->assertOk()->json('report_ids.Heart');
        $report = AiReport::findOrFail($reportId);
        $this->assertSame($aiResult, $report->ai_response);
        $this->assertSame("Track - {$reportId}", $report->report_name);
        $this->assertSame(2, UserAnswer::where('ai_report_id', $reportId)->count());
        Http::assertSent(fn ($request) => str_contains($request['messages'][0]['content'], 'Organ: Heart'));
    }

    public function test_report_is_still_saved_with_an_empty_result_when_the_ai_fails(): void
    {
        Http::fake(['*' => Http::response('Server error', 500)]);

        $reportId = $this->postJson('/api/submit-and-generate-report', $this->payload([1]))
            ->assertOk()
            ->json('report_ids.Heart');

        $this->assertSame([], AiReport::findOrFail($reportId)->ai_response);
    }

    private function payload(array $questionIds): array
    {
        $answers = collect($questionIds)->map(fn ($questionId) => [
            'question_id' => $questionId,
            'option_ids' => QuestionOption::where('question_id', $questionId)->orderBy('id')->value('id'),
        ])->all();

        return ['answers' => $answers, 'timezone' => 'UTC'];
    }
}
