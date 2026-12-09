<?php

namespace Tests\Feature;

use App\Models\HealthReport;
use App\Models\Question;
use App\Models\User;
use App\Models\UserAnswer;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CheckInTodayTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        $this->user = User::factory()->create(['gender' => 'female']);
    }

    public function test_requires_authentication(): void
    {
        $this->getJson('/api/check-in/today?today=2027-01-11')->assertUnauthorized();
    }

    public function test_missing_or_invalid_today_returns_400(): void
    {
        Sanctum::actingAs($this->user);

        $this->getJson('/api/check-in/today')->assertStatus(400);
        $this->getJson('/api/check-in/today?today=tomorrow')->assertStatus(400);
        $this->getJson('/api/check-in/today?today=2027-02-30')->assertStatus(400);
    }

    public function test_returns_cards_with_expected_shape_and_no_warning_levels(): void
    {
        Sanctum::actingAs($this->user);

        $response = $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk();

        $response->assertJsonStructure([
            'date', 'already_submitted', 'health_report_id', 'sweep_due',
            'sweep' => ['id', 'code', 'type', 'text_en', 'text_mm', 'sensitive', 'skippable', 'number', 'exclusive', 'private', 'options' => [['id', 'option_no', 'text_en', 'text_mm', 'area']]],
            'questions' => [['id', 'code', 'type', 'text_en', 'text_mm', 'sensitive', 'number', 'options']],
        ]);
        $this->assertFalse($response->json('already_submitted'));
        $this->assertTrue($response->json('sweep_due'));
        $this->assertSame('GATE-PREG-01', $response->json('questions.0.code'));
        $this->assertCount(12, $response->json('questions'));
        $this->assertStringNotContainsString('warning_level', $response->getContent());
        $this->assertStringNotContainsString('meaning', $response->getContent());
    }

    public function test_number_question_carries_its_range(): void
    {
        Sanctum::actingAs($this->user);

        $cards = collect($this->getJson('/api/check-in/today?today=2027-01-11')->json('questions'))->keyBy('code');

        $this->assertSame('number', $cards['ACT-SLEEP-01']['type']);
        $this->assertSame(['unit' => 'hours', 'min' => 0, 'max' => 14, 'step' => 0.5], $cards['ACT-SLEEP-01']['number']);
        $this->assertSame([], $cards['ACT-SLEEP-01']['options']);
    }

    public function test_already_submitted_returns_empty_list_and_report_id(): void
    {
        Sanctum::actingAs($this->user);
        $report = HealthReport::create(['user_id' => $this->user->id, 'report_date' => '2027-01-11', 'status' => 'completed']);

        $response = $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk();

        $this->assertTrue($response->json('already_submitted'));
        $this->assertSame($report->id, $response->json('health_report_id'));
        $this->assertSame([], $response->json('questions'));
    }

    public function test_sweep_present_even_when_not_due(): void
    {
        Sanctum::actingAs($this->user);
        $report = HealthReport::create(['user_id' => $this->user->id, 'report_date' => '2027-01-11', 'status' => 'completed']);

        $this->getJson('/api/check-in/today?today=2027-01-11')->assertJsonPath('sweep.code', 'SIGN-SCREEN-01');
    }

    public function test_daily_check_is_not_answered_when_no_legacy_questions_are_active_and_no_report(): void
    {
        Sanctum::actingAs($this->user);

        $this->getJson('/api/daily-check?today=2027-01-11')->assertOk()->assertJsonPath('answered_today', false);

        HealthReport::create(['user_id' => $this->user->id, 'report_date' => '2027-01-11', 'status' => 'pending']);

        $this->getJson('/api/daily-check?today=2027-01-11')->assertJsonPath('answered_today', true);
    }

    public function test_legacy_daily_questions_endpoint_returns_no_coded_questions(): void
    {
        Sanctum::actingAs($this->user);

        $this->getJson('/api/daily-questions')->assertOk()->assertJsonPath('questions', []);
    }

    public function test_today_tells_whether_the_latest_pregnancy_answer_is_yes(): void
    {
        Sanctum::actingAs($this->user);
        $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk()->assertJsonPath('pregnant', false);

        $q = Question::where('code', 'GATE-PREG-01')->firstOrFail();
        UserAnswer::create([
            'user_id' => $this->user->id, 'question_id' => $q->id,
            'option_id' => $q->options()->where('option_no', 1)->value('id'),
            'answer_status' => 'answered', 'answered_date' => '2027-01-05 10:00:00',
        ]);

        $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk()->assertJsonPath('pregnant', true);
    }

    public function test_number_cards_carry_no_options(): void
    {
        $question = Question::where('code', 'ACT-BETEL-01')->with('options')->firstOrFail();
        $this->assertSame('number', $question->question_type);

        $this->assertSame([], \App\Http\Resources\CheckInCardResource::make($question)->resolve(request())['options']->all());
    }

    public function test_today_reports_the_status_of_an_existing_report(): void
    {
        Sanctum::actingAs($this->user);
        $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk()->assertJsonPath('report_status', null);

        HealthReport::create(['user_id' => $this->user->id, 'report_date' => '2027-01-11', 'status' => 'pending', 'job_params' => '{}']);

        $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk()->assertJsonPath('report_status', 'pending');
    }

    public function test_follow_ups_have_no_levels(): void
    {
        Sanctum::actingAs($this->user);
        \App\Models\OpenSign::create(['user_id' => $this->user->id, 'sign_code' => 'SIGN-SCREEN-01#14', 'status' => 'active', 'opened_on' => '2027-01-05', 'last_asked_on' => '2027-01-10']);
        $text = Question::where('code', 'SIGN-SCREEN-01')->first()->options()->where('option_no', 14)->value('option_text_en');

        $response = $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk();

        $follow = $response->json('follow_ups.0');
        $this->assertSame(['id', 'sign_code', 'sign_en', 'sign_mm', 'sensitive'], array_keys($follow));
        $this->assertSame($text, $follow['sign_en']);
        $this->assertStringNotContainsString('urgent_today', json_encode($response->json('follow_ups')));
    }

    public function test_no_follow_ups_after_todays_report(): void
    {
        Sanctum::actingAs($this->user);
        \App\Models\OpenSign::create(['user_id' => $this->user->id, 'sign_code' => 'SIGN-SCREEN-01#14', 'status' => 'active', 'opened_on' => '2027-01-05', 'last_asked_on' => '2027-01-10']);
        HealthReport::create(['user_id' => $this->user->id, 'report_date' => '2027-01-11', 'status' => 'pending', 'job_params' => '{}']);

        $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk()->assertJsonPath('follow_ups', []);
    }

    public function test_follow_ups_is_always_present(): void
    {
        Sanctum::actingAs($this->user);

        $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk()->assertJsonPath('follow_ups', []);
    }

    public function test_today_includes_eligible_follow_up_cards_when_parent_is_due(): void
    {
        Sanctum::actingAs($this->user);
        foreach (Question::whereNotNull('code')->where('is_active', true)->where('config->follow_up_only', null)->get() as $q) {
            if ($q->code !== 'ACT-HEAT-01') {
                $opt = $q->options()->orderBy('option_no')->first();
                UserAnswer::create([
                    'user_id' => $this->user->id,
                    'question_id' => $q->id,
                    'option_id' => $q->question_type === 'number' ? null : $opt?->id,
                    'answer_value' => $q->question_type === 'number' ? '1' : null,
                    'answer_status' => 'answered',
                    'answered_date' => '2027-01-10 10:00:00',
                ]);
            }
        }

        $response = $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk();

        $followUpCodes = array_column($response->json('follow_up_cards') ?? [], 'code');
        $this->assertContains('ACT-HEAT-02', $followUpCodes);
        $heatCard = collect($response->json('follow_up_cards'))->firstWhere('code', 'ACT-HEAT-02');
        $this->assertSame(['code' => 'ACT-HEAT-01', 'options' => [2, 3, 4]], $heatCard['triggered_by']);
    }

    public function test_today_includes_context_flags_and_chained_follow_up_cards(): void
    {
        $weight = Question::where('code', 'TREND-WEIGHT-01')->firstOrFail();
        \App\Models\HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => ['conditions' => ['diabetes' => ['status' => 'yes', 'type' => 'type2'], 'heart_failure' => ['status' => 'yes']]],
        ]);
        UserAnswer::create([
            'user_id' => $this->user->id,
            'question_id' => $weight->id,
            'option_id' => null,
            'answer_value' => '64.5',
            'answer_status' => 'answered',
            'answered_date' => '2026-12-01 10:00:00',
        ]);
        foreach (Question::whereNotNull('code')->where('is_active', true)->where('config->follow_up_only', null)->get() as $q) {
            if (! in_array($q->code, ['TREND-BP-01A', 'TREND-SUGAR-01A', 'TREND-WEIGHT-01'], true)) {
                $opt = $q->options()->orderBy('option_no')->first();
                UserAnswer::create([
                    'user_id' => $this->user->id,
                    'question_id' => $q->id,
                    'option_id' => $q->question_type === 'number' ? null : $opt?->id,
                    'answer_value' => $q->question_type === 'number' ? '1' : null,
                    'answer_status' => 'answered',
                    'answered_date' => '2027-01-10 10:00:00',
                ]);
            }
        }

        Sanctum::actingAs($this->user);
        $response = $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk();

        $this->assertTrue($response->json('context.heart_failure'));
        $this->assertSame(64.5, (float) $response->json('context.previous_weight_kg'));
        $this->assertTrue($response->json('context.bp_standing_risk'));

        $followCodes = array_column($response->json('follow_up_cards') ?? [], 'code');
        foreach (['TREND-BP-01B', 'TREND-BP-01C', 'TREND-BP-01D', 'TREND-SUGAR-01B', 'TREND-SUGAR-01R', 'TREND-SUGAR-01C', 'TREND-WEIGHT-01B'] as $code) {
            $this->assertContains($code, $followCodes, $code);
        }
    }

    public function test_already_submitted_keeps_sign_follow_up_drills_and_pregnant_context_for_recheck(): void
    {
        Sanctum::actingAs($this->user);
        HealthReport::create(['user_id' => $this->user->id, 'report_date' => '2027-01-11', 'status' => 'completed']);

        $response = $this->getJson('/api/check-in/today?today=2027-01-11')->assertOk();

        $this->assertTrue($response->json('already_submitted'));
        $followCodes = array_column($response->json('follow_up_cards') ?? [], 'code');
        $this->assertContains('SIGN-STROKE-01', $followCodes);
        $this->assertContains('SIGN-CHEST-01A', $followCodes);
        $this->assertNotContains('ACT-HEAT-02', $followCodes);
        $this->assertArrayHasKey('pregnant', $response->json('context'));
    }
}
