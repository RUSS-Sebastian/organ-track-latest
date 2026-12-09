<?php

namespace Tests\Feature;

use App\Models\HealthProfile;
use App\Models\HealthReport;
use App\Models\OpenSign;
use App\Models\Question;
use App\Models\User;
use App\Models\UserAnswer;
use Carbon\CarbonImmutable;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ClinicSummaryTest extends TestCase
{
    use RefreshDatabase;

    private const TODAY = '2027-02-15';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
    }

    private function q(string $code): Question
    {
        return Question::with('options')->where('code', $code)->firstOrFail();
    }

    private function optId(Question $q, int $no): int
    {
        return (int) $q->options->firstWhere('option_no', $no)->id;
    }

    private function saveAnswer(User $user, string $code, string $date, ?int $optNo = null, ?string $value = null): void
    {
        $q = $this->q($code);
        UserAnswer::create([
            'user_id' => $user->id,
            'question_id' => $q->id,
            'option_id' => $optNo === null ? null : $this->optId($q, $optNo),
            'answer_value' => $value,
            'answer_status' => 'answered',
            'answered_date' => $date.' 09:00:00',
        ]);
    }

    public function test_requires_authentication_and_validates_query_params(): void
    {
        $this->getJson('/api/clinic-summary?today='.self::TODAY)->assertUnauthorized();

        $user = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($user);

        $this->getJson('/api/clinic-summary')->assertStatus(400);
        $this->getJson('/api/clinic-summary?today=15-02-2027')->assertStatus(400);
        $this->getJson('/api/clinic-summary?today='.self::TODAY.'&days=10')->assertStatus(422);
    }

    public function test_empty_user_gets_clean_default_structure(): void
    {
        $user = User::factory()->create(['gender' => 'male']);
        Sanctum::actingAs($user);

        $res = $this->getJson('/api/clinic-summary?today='.self::TODAY)->assertOk();

        $res->assertJson([
            'days' => 30,
            'start_date' => '2027-01-17',
            'end_date' => self::TODAY,
            'check_in_days' => 0,
            'profile' => [
                'has_profile' => false,
                'gender' => 'male',
                'pregnant' => false,
                'pregnancy_weeks' => null,
                'conditions' => [],
                'medicines' => [],
                'allergies' => [],
                'removed_organs' => [],
            ],
            'open_signs' => [],
            'recent_warnings' => [],
            'mood' => [],
            'habits' => ['watch' => [], 'helping' => []],
        ]);
    }

    public function test_builds_background_warnings_measurements_mood_habits_and_scopes_to_caller_and_window(): void
    {
        $user = User::factory()->create(['gender' => 'female']);
        $other = User::factory()->create(['gender' => 'female']);

        HealthProfile::create([
            'user_id' => $user->id,
            'consent' => false,
            'sections' => [
                'body' => ['birth_year' => 1995],
                'conditions' => ['high_bp' => ['status' => 'yes']],
                'medicines' => ['blood_pressure' => ['status' => 'yes']],
                'allergies' => ['penicillin' => ['status' => 'yes']],
                'operations' => ['removed' => ['gallbladder' => 'yes']],
                'sex_health' => [
                    'pregnant' => 'yes',
                    'due_date' => CarbonImmutable::parse(self::TODAY)->addDays(70)->toDateString(),
                ],
            ],
            'section_dates' => ['sex_health' => self::TODAY],
        ]);

        // Another user's sensitive data must never appear
        HealthProfile::create([
            'user_id' => $other->id,
            'consent' => true,
            'sections' => ['conditions' => ['diabetes' => ['status' => 'yes']]],
        ]);
        $this->saveAnswer($other, 'TREND-WEIGHT-01', self::TODAY, null, '99.9');
        OpenSign::create([
            'user_id' => $other->id, 'sign_code' => 'SIGN-SCREEN-01#4',
            'status' => OpenSign::STATUS_ACTIVE, 'opened_on' => '2027-02-14',
        ]);

        // Caller's open signs (chest pain + private vaginal bleeding)
        OpenSign::create([
            'user_id' => $user->id, 'sign_code' => 'SIGN-SCREEN-01#4',
            'status' => OpenSign::STATUS_ACTIVE, 'opened_on' => '2027-02-14',
        ]);
        OpenSign::create([
            'user_id' => $user->id, 'sign_code' => 'SIGN-SCREEN-01#30',
            'status' => OpenSign::STATUS_ACTIVE, 'opened_on' => '2027-02-13',
        ]);

        // Recent check-in answers within 7d
        HealthReport::create(['user_id' => $user->id, 'report_date' => '2027-02-14', 'status' => 'completed']);
        $this->saveAnswer($user, 'SIGN-SCREEN-01', '2027-02-14', 4);
        $this->saveAnswer($user, 'SIGN-SCREEN-01', '2027-02-14', 30);
        // Averaged BP on 2027-02-14 (140/90 and 144/94 -> 142/92)
        $this->saveAnswer($user, 'TREND-BP-01B', '2027-02-14', 1, '140');
        $this->saveAnswer($user, 'TREND-BP-01B', '2027-02-14', 2, '90');
        $this->saveAnswer($user, 'TREND-BP-01B', '2027-02-14', 3, '144');
        $this->saveAnswer($user, 'TREND-BP-01B', '2027-02-14', 4, '94');
        // Fasting sugar on 2027-02-14
        $this->saveAnswer($user, 'TREND-SUGAR-01B', '2027-02-14', 1);
        $this->saveAnswer($user, 'TREND-SUGAR-01R', '2027-02-14', null, '182');
        // Weight on 2027-02-14 + older weight 20 days ago
        $this->saveAnswer($user, 'TREND-WEIGHT-01', '2027-02-14', null, '64.5');
        $this->saveAnswer($user, 'TREND-WEIGHT-01', '2027-01-25', null, '62.0');
        // HbA1c 20 days ago
        $this->saveAnswer($user, 'TREND-SUGAR-02B', '2027-01-25', null, '7.4');
        // PHQ-2 score = 1 + 2 = 3/6 (elevated, sensitive)
        $this->saveAnswer($user, 'MOOD-PHQ-01', '2027-02-14', 2, '1');
        $this->saveAnswer($user, 'MOOD-PHQ-01', '2027-02-14', 3, '2');
        // Habits (alcohol sensitive, physical activity helping)
        $this->saveAnswer($user, 'ACT-ALC-01', '2027-02-14', null, '2');
        foreach (['2027-02-12', '2027-02-13', '2027-02-14'] as $d) {
            $this->saveAnswer($user, 'ACT-MOVE-01', $d, 1);
        }

        Sanctum::actingAs($user);

        // 30-day view includes older weight & HbA1c
        $res30 = $this->getJson('/api/clinic-summary?today='.self::TODAY.'&days=30')->assertOk();
        $data30 = $res30->json();

        $this->assertSame(4, $data30['check_in_days']);
        $this->assertTrue($data30['profile']['has_profile']);
        $this->assertSame(32, $data30['profile']['age']);
        $this->assertTrue($data30['profile']['pregnant']);
        $this->assertSame(30, $data30['profile']['pregnancy_weeks']);
        $this->assertSame(['high blood pressure'], $data30['profile']['conditions']);
        $this->assertSame(['blood pressure'], $data30['profile']['medicines']);
        $this->assertSame(['penicillin'], $data30['profile']['allergies']);
        $this->assertSame(['Gall Bladder'], $data30['profile']['removed_organs']);
        $this->assertArrayNotHasKey('email', $data30['profile']);

        $this->assertCount(2, $data30['open_signs']);
        $openByCode = collect($data30['open_signs'])->keyBy('sign_code');
        $this->assertFalse($openByCode['SIGN-SCREEN-01#4']['sensitive']);
        $this->assertTrue($openByCode['SIGN-SCREEN-01#30']['sensitive']);

        $this->assertSame('emergency_now', $data30['recent_warnings'][0]['level']);
        $this->assertSame(4, $data30['recent_warnings'][0]['option_no']);

        $this->assertSame([['date' => '2027-02-14', 'systolic' => 142, 'diastolic' => 92]], $data30['measurements']['bp']);
        $this->assertSame(182.0, (float) $data30['measurements']['sugar'][0]['mg_dl']);
        $this->assertNotNull($data30['measurements']['sugar'][0]['timing_en']);
        $this->assertCount(2, $data30['measurements']['weight']);
        $this->assertCount(1, $data30['measurements']['hba1c']);

        $this->assertSame(3, $data30['mood'][0]['score']);
        $this->assertTrue($data30['mood'][0]['elevated']);
        $this->assertTrue($data30['mood'][0]['sensitive']);

        $watchCodes = array_column($data30['habits']['watch'], 'code');
        $helpCodes = array_column($data30['habits']['helping'], 'code');
        $this->assertContains('ACT-ALC-01', $watchCodes);
        $this->assertContains('ACT-MOVE-01', $helpCodes);

        // 7-day view excludes the 20-day-old weight and HbA1c
        $res7 = $this->getJson('/api/clinic-summary?today='.self::TODAY.'&days=7')->assertOk();
        $this->assertCount(1, $res7->json('measurements.weight'));
        $this->assertCount(0, $res7->json('measurements.hba1c'));
    }
}
