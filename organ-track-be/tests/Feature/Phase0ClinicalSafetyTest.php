<?php

namespace Tests\Feature;

use App\Models\HealthProfile;
use App\Models\OpenSign;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\User;
use App\Models\UserAnswer;
use Carbon\CarbonImmutable;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class Phase0ClinicalSafetyTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private string $today;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        config(['services.openrouter.api_key' => 'test-key']);
        Http::preventStrayRequests();
        $this->user = User::factory()->create(['gender' => 'female']);
        $this->today = CarbonImmutable::now('UTC')->toDateString();
        Sanctum::actingAs($this->user);
    }

    private function q(string $code): Question
    {
        return Question::with('options')->where('code', $code)->firstOrFail();
    }

    private function optId(Question $q, int $no): int
    {
        return (int) $q->options->firstWhere('option_no', $no)->id;
    }

    public function test_symptom_tracker_floors_red_flags_strips_water_opens_sign_and_shows_in_clinic_summary(): void
    {
        // Mock LLM attempting to minimize hematemesis as "Good" AND mixing water advice with legitimate fluid red flags
        Http::fake(['*' => Http::response(['choices' => [['message' => ['content' => json_encode([
            'risk_level' => 'Good',
            'possible_indicators' => ['mild stomach irritation', 'Fluid retention in legs'],
            'immediate_recommendations' => ['Drink plenty of water tonight', 'Rest quietly'],
            'lifestyle_adjustments' => ['Stay hydrated throughout the day', 'Eat soft bland foods'],
            'seek_medical_help_if' => ['Unable to keep fluids down', 'pain continues'],
        ])]]]])]);

        $res = $this->postJson('/api/submit-and-generate-report', [
            'answers' => [
                ['question_id' => 73, 'option_ids' => 219], // Vomited blood or black material -> emergency_now
            ],
            'timezone' => 'UTC',
        ])->assertOk();

        $reportId = $res->json('report_ids.Stomach');
        $this->assertSame('emergency_now', $res->json('warnings.0.level'));

        $report = $this->getJson("/api/ai-report/{$reportId}")->assertOk();
        $this->assertSame('High', $report->json('riskLevel'));
        $this->assertSame('emergency_now', $report->json('warnings.0.level'));
        $this->assertSame(['Rest quietly'], $report->json('immediateRecommendations'));
        $this->assertSame(['Eat soft bland foods'], $report->json('lifestyleAdjustments'));
        $this->assertContains('Fluid retention in legs', $report->json('indicators'));
        $this->assertContains('Unable to keep fluids down', $report->json('seekMedical'));

        // OpenSign + ClinicSummary both capture the serious symptom sign
        $this->assertSame(1, OpenSign::where('user_id', $this->user->id)->where('sign_code', 'SYMPTOM#73#219')->count());

        $summary = $this->getJson('/api/clinic-summary?today='.$this->today)->assertOk();
        $this->assertSame('SYMPTOM#73#219', $summary->json('open_signs.0.sign_code'));
        $this->assertSame('emergency_now', $summary->json('recent_warnings.0.level'));
    }

    public function test_symptom_tracker_keeps_red_flag_warning_and_high_risk_when_ai_fails(): void
    {
        Http::fake(['*' => Http::response('Down', 500)]);

        $res = $this->postJson('/api/submit-and-generate-report', [
            'answers' => [['question_id' => 135, 'option_ids' => 403]], // One-sided weakness -> emergency_now
            'timezone' => 'UTC',
        ])->assertOk();

        $report = $this->getJson('/api/ai-report/'.$res->json('report_ids.Blood Vessels'))->assertOk();
        $this->assertSame('High', $report->json('riskLevel'));
        $this->assertSame('emergency_now', $report->json('warnings.0.level'));
    }

    public function test_all_mapped_symptom_red_flag_ids_exist_in_seeded_database(): void
    {
        foreach ([1, 28, 32, 44, 48, 50, 73, 75, 98, 116, 127, 132, 134, 135, 136, 137, 138, 139, 147, 150, 156, 157, 160] as $qId) {
            $this->assertNotNull(Question::find($qId), "Missing seeded symptom question {$qId}");
        }
        $this->assertNotNull(QuestionOption::find(219));
        $this->assertNotNull(QuestionOption::find(403));
        $this->assertNotNull(QuestionOption::find(469));
    }

    public function test_clinic_summary_includes_numeric_warnings_and_pregnancy_respects_newer_profile_no(): void
    {
        Queue::fake();
        $yesterday = CarbonImmutable::now('UTC')->subDay()->toDateString();

        // User previously answered GATE-PREG-01 = Yes yesterday, then updated Health Profile today to pregnant = no
        $pregGate = $this->q('GATE-PREG-01');
        UserAnswer::create([
            'user_id' => $this->user->id,
            'question_id' => $pregGate->id,
            'option_id' => $this->optId($pregGate, 1),
            'answer_status' => 'answered',
            'answered_date' => $yesterday.' 09:00:00',
        ]);
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => false,
            'sections' => ['sex_health' => ['pregnant' => 'no']],
            'section_dates' => ['sex_health' => $this->today],
        ]);

        // Submit severe hypertensive crisis BP (185/122) via daily check-in today
        $bp = $this->q('TREND-BP-01B');
        $this->postJson('/api/submit-daily', [
            'answers' => [[
                'question_id' => $bp->id,
                'rows' => [
                    ['option_id' => $this->optId($bp, 1), 'value' => '185'],
                    ['option_id' => $this->optId($bp, 2), 'value' => '122'],
                ],
            ]],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertOk();

        // NumericWarningService warning appears in ClinicSummary AND opens non-sweep urgent_today sign
        $summary = $this->getJson('/api/clinic-summary?today='.$this->today)->assertOk();
        $this->assertFalse($summary->json('profile.pregnant'), 'Newer HealthProfile pregnant=no overrides older gate Yes');
        $this->assertContains('TREND-BP-01B', array_column($summary->json('recent_warnings'), 'code'));
        $this->assertSame(1, OpenSign::where('user_id', $this->user->id)->where('sign_code', 'TREND-BP-01B#901')->count());
    }

    public function test_same_day_edit_rolls_back_accidental_open_sign_opened_today(): void
    {
        Queue::fake();
        $sweep = $this->q('SIGN-SCREEN-01');
        $food = $this->q('ACT-FOOD-03');

        // Accidental tick of serious sweep sign #14 today
        $this->postJson('/api/submit-daily', [
            'answers' => [
                ['question_id' => $sweep->id, 'option_ids' => [$this->optId($sweep, 14)]],
                ['question_id' => $food->id, 'option_ids' => [$this->optId($food, 1)]],
            ],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertOk();
        $this->assertSame(1, OpenSign::where('user_id', $this->user->id)->where('sign_code', 'SIGN-SCREEN-01#14')->count());

        // Same-day PUT edit removes accidental #14 -> open sign created today is rolled back
        $this->putJson('/api/submit-daily', [
            'answers' => [
                ['question_id' => $sweep->id, 'option_ids' => [$this->optId($sweep, 37)]], // None of these
                ['question_id' => $food->id, 'option_ids' => [$this->optId($food, 1)]],
            ],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertOk();
        $this->assertSame(0, OpenSign::where('user_id', $this->user->id)->where('sign_code', 'SIGN-SCREEN-01#14')->count());
    }

    public function test_pregnancy_severe_hyperglycemia_escalates_beyond_watch(): void
    {
        Queue::fake();
        $pregGate = $this->q('GATE-PREG-01');
        $sugar = $this->q('TREND-SUGAR-01R');

        $res = $this->postJson('/api/submit-daily', [
            'answers' => [
                ['question_id' => $pregGate->id, 'option_ids' => [$this->optId($pregGate, 1)]],
                ['question_id' => $sugar->id, 'value' => '280'],
            ],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertOk();

        $this->assertSame('urgent_today', $res->json('warnings.0.level'));
        $this->assertSame(907, $res->json('warnings.0.option_no'));

        $pregSign = OpenSign::where('user_id', $this->user->id)
            ->where('sign_code', 'TREND-SUGAR-01R#907')
            ->firstOrFail();
        $this->postJson("/api/open-signs/{$pregSign->id}/snooze", ['today' => $this->today])
            ->assertStatus(422);
    }

    public function test_undated_pregnancy_profile_expires_and_multi_option_symptom_red_flag_is_not_truncated(): void
    {
        $oldDate = CarbonImmutable::parse($this->today)->subDays(300)->toDateString();
        $this->assertFalse(
            \App\Services\PregnancyWeeks::isPregnant(
                null,
                ['sex_health' => ['pregnant' => 'yes']],
                $oldDate,
                $this->today
            )
        );

        Http::fake(['*' => Http::response(['choices' => [['message' => ['content' => json_encode([
            'risk_level' => 'Good',
            'possible_indicators' => [],
            'immediate_recommendations' => [],
            'lifestyle_adjustments' => [],
            'seek_medical_help_if' => [],
        ])]]]])]);

        // Option 217 ("No") listed before 219 ("Vomited blood") -> must NOT drop 219!
        $benignId = (int) QuestionOption::where('question_id', 73)->where('id', '!=', 219)->value('id');
        $res = $this->postJson('/api/submit-and-generate-report', [
            'answers' => [
                ['question_id' => 73, 'option_ids' => [$benignId, 219]],
            ],
            'timezone' => 'UTC',
        ])->assertOk();

        $this->assertSame('emergency_now', $res->json('warnings.0.level'));
    }
}
