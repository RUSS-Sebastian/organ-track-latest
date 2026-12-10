<?php

namespace Tests\Feature;

use App\Models\AiReport;
use App\Models\User;
use App\Models\UserAnswer;
use App\Services\HealthProfileSummary;
use Carbon\CarbonImmutable;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class Phase2AAccessibilityTest extends TestCase
{
    use RefreshDatabase;

    public function test_medicines_and_allergies_accept_no_and_exclude_them_from_summaries(): void
    {
        $today = '2027-02-15';
        $this->travelTo("{$today} 10:00:00");

        $user = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($user);

        $this->putJson('/api/health-profile/consent', ['consent' => true])->assertOk();

        $this->putJson('/api/health-profile/sections/medicines', [
            'data' => [
                'none' => false,
                'blood_pressure' => ['status' => 'no'],
                'insulin' => ['status' => 'yes', 'detail' => 'morning'],
                'painkillers' => ['status' => 'not_sure'],
            ],
        ])
            ->assertOk()
            ->assertJsonPath('sections.medicines.blood_pressure.status', 'no');

        $this->putJson('/api/health-profile/sections/allergies', [
            'data' => [
                'none' => false,
                'penicillin' => ['status' => 'no'],
                'foods' => ['status' => 'yes', 'reaction' => 'rash'],
            ],
        ])
            ->assertOk()
            ->assertJsonPath('sections.allergies.penicillin.status', 'no');

        $summary = app(HealthProfileSummary::class)->build($user->fresh(), Carbon::parse($today));
        $this->assertNotNull($summary);
        $this->assertStringContainsString('insulin', $summary);
        $this->assertStringContainsString('foods (rash)', $summary);
        $this->assertStringContainsString('Not sure: medicine: painkillers most days', $summary);
        $this->assertStringNotContainsStringIgnoringCase('blood pressure', $summary);
        $this->assertStringNotContainsStringIgnoringCase('penicillin', $summary);

        $clinic = $this->getJson("/api/clinic-summary?today={$today}")->assertOk();
        $this->assertSame(['insulin'], $clinic->json('profile.medicines'));
        $this->assertSame([['key' => 'insulin', 'detail' => 'morning']], $clinic->json('profile.medicine_details'));
        $this->assertSame(['foods'], $clinic->json('profile.allergies'));
    }

    public function test_medicines_and_allergies_with_explicit_no_and_none_flag_stay_excluded(): void
    {
        $today = '2027-02-15';
        $this->travelTo("{$today} 10:00:00");

        $user = User::factory()->create(['gender' => 'male']);
        Sanctum::actingAs($user);

        $this->putJson('/api/health-profile/consent', ['consent' => true])->assertOk();

        $this->putJson('/api/health-profile/sections/medicines', [
            'data' => [
                'none' => true,
                'blood_pressure' => ['status' => 'no'],
                'diabetes_tablets' => ['status' => 'no'],
            ],
        ])->assertOk();

        $this->putJson('/api/health-profile/sections/allergies', [
            'data' => [
                'none' => true,
                'penicillin' => ['status' => 'no'],
                'sulfa' => ['status' => 'no'],
            ],
        ])->assertOk();

        $summary = app(HealthProfileSummary::class)->build($user->fresh(), Carbon::parse($today));
        $this->assertNotNull($summary);
        $this->assertStringContainsString('No regular medicines', $summary);
        $this->assertStringContainsString('No known allergies', $summary);
        $this->assertStringNotContainsStringIgnoringCase('blood pressure', $summary);
        $this->assertStringNotContainsStringIgnoringCase('penicillin', $summary);

        $clinic = $this->getJson("/api/clinic-summary?today={$today}")->assertOk();
        $this->assertSame([], $clinic->json('profile.medicines'));
        $this->assertSame([], $clinic->json('profile.medicine_details'));
        $this->assertSame([], $clinic->json('profile.allergies'));
    }

    public function test_symptom_tracker_supports_unknown_alongside_answered_red_flags(): void
    {
        $this->seed([OrganSeeder::class, QuestionSeeder::class]);
        config(['services.openrouter.api_key' => 'test-key']);
        Http::preventStrayRequests();

        $user = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($user);

        Http::fake([
            '*' => Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode([
                            'risk_level' => 'Low',
                            'possible_indicators' => ['under review'],
                            'immediate_recommendations' => ['rest'],
                            'lifestyle_adjustments' => ['avoid strain'],
                            'seek_medical_help_if' => ['symptoms worsen'],
                        ]),
                    ],
                ]],
            ]),
        ]);

        $res = $this->postJson('/api/submit-and-generate-report', [
            'answers' => [
                ['question_id' => 1, 'option_ids' => 3], // Heart red flag (emergency_now)
                ['question_id' => 2, 'status' => 'unknown'], // Heart unknown
                ['question_id' => 73, 'status' => 'unknown'], // Stomach standalone unknown
            ],
            'timezone' => CarbonImmutable::now('UTC')->timezoneName,
        ])->assertOk();

        $heartReportId = $res->json('report_ids.Heart');
        $stomachReportId = $res->json('report_ids.Stomach');
        $this->assertNotNull($heartReportId);
        $this->assertNotNull($stomachReportId);

        // Red-flag evaluation still triggers on answered items and floors Heart risk to High
        $this->assertSame('emergency_now', $res->json('warnings.0.level'));
        $this->assertSame(1, $res->json('warnings.0.question_id'));

        $heartReport = AiReport::findOrFail($heartReportId);
        $this->assertSame('High', $heartReport->ai_response['risk_level']);
        $this->assertSame('emergency_now', $heartReport->ai_response['warnings'][0]['level']);

        $stomachReport = AiReport::findOrFail($stomachReportId);
        // All-"Not sure" answers for an organ must never yield an all-clear ("Good"/"Low")
        $this->assertSame('Unknown', $stomachReport->ai_response['risk_level']);
        $this->assertNotEmpty($stomachReport->ai_response['immediate_recommendations']);
        $this->assertArrayNotHasKey('warnings', $stomachReport->ai_response);

        // UserAnswer persistence: answered vs unknown
        $q1Answer = UserAnswer::where('ai_report_id', $heartReportId)->where('question_id', 1)->firstOrFail();
        $this->assertSame(3, $q1Answer->option_id);
        $this->assertSame('answered', $q1Answer->answer_status);

        $q2Answer = UserAnswer::where('ai_report_id', $heartReportId)->where('question_id', 2)->firstOrFail();
        $this->assertNull($q2Answer->option_id);
        $this->assertSame('unknown', $q2Answer->answer_status);

        $q73Answer = UserAnswer::where('ai_report_id', $stomachReportId)->where('question_id', 73)->firstOrFail();
        $this->assertNull($q73Answer->option_id);
        $this->assertSame('unknown', $q73Answer->answer_status);

        // Mixed-answer Heart prompt still sent to OpenRouter with "Answer: Not sure";
        // all-unknown Stomach short-circuits safely without calling OpenRouter.
        Http::assertSentCount(1);
        Http::assertSent(fn ($request) => str_contains($request['messages'][0]['content'], 'Organ: Heart')
            && str_contains($request['messages'][0]['content'], 'Answer: Not sure'));
    }

    public function test_symptom_tracker_all_unknown_answers_never_return_all_clear(): void
    {
        $this->seed([OrganSeeder::class, QuestionSeeder::class]);
        Http::fake();

        $user = User::factory()->create(['gender' => 'male']);
        Sanctum::actingAs($user);

        $res = $this->postJson('/api/submit-and-generate-report', [
            'answers' => [
                ['question_id' => 1, 'status' => 'unknown'],
                ['question_id' => 2, 'status' => 'unknown'],
            ],
            'timezone' => CarbonImmutable::now('UTC')->timezoneName,
        ])->assertOk();

        $reportId = $res->json('report_ids.Heart');
        $this->assertNotNull($reportId);

        $report = AiReport::findOrFail($reportId);
        $this->assertSame('Unknown', $report->ai_response['risk_level']);
        $this->assertNotEmpty($report->ai_response['seek_medical_help_if']);

        Http::assertNothingSent();

        $this->assertSame(
            2,
            UserAnswer::where('ai_report_id', $reportId)
                ->whereNull('option_id')
                ->where('answer_status', 'unknown')
                ->count()
        );
    }
}
