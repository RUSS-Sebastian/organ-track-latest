<?php

namespace Tests\Feature;

use App\Models\AiReport;
use App\Models\CaregiverShare;
use App\Models\HealthProfile;
use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\OpenSign;
use App\Models\OrganScoreHistory;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\SmallStep;
use App\Models\User;
use App\Models\UserAnswer;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class Phase3ADataRightsAndPreferencesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
    }

    public function test_me_returns_default_preferences(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('day_reset_hour', 0)
            ->assertJsonPath('privacy_mask_default', false);
    }

    public function test_update_preferences_persists_and_validates_ranges(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->putJson('/api/user/preferences', ['day_reset_hour' => -1])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['day_reset_hour']);

        $this->putJson('/api/user/preferences', ['day_reset_hour' => 24])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['day_reset_hour']);

        $this->putJson('/api/user/preferences', [
            'day_reset_hour' => 4,
            'privacy_mask_default' => true,
        ])
            ->assertOk()
            ->assertJsonPath('day_reset_hour', 4)
            ->assertJsonPath('privacy_mask_default', true);

        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('day_reset_hour', 4)
            ->assertJsonPath('privacy_mask_default', true);

        // Partial update keeps the other preference intact
        $this->putJson('/api/user/preferences', ['privacy_mask_default' => false])
            ->assertOk()
            ->assertJsonPath('day_reset_hour', 4)
            ->assertJsonPath('privacy_mask_default', false);

        $fresh = $user->fresh();
        $this->assertSame(4, $fresh->day_reset_hour);
        $this->assertFalse($fresh->privacy_mask_default);
    }

    public function test_account_export_requires_authentication(): void
    {
        $this->getJson('/api/account/export')->assertUnauthorized();
    }

    public function test_account_export_returns_callers_bundle_without_secrets_or_bystander_data(): void
    {
        $user = User::factory()->create([
            'name' => 'Aung Kyaw',
            'email' => 'aung@example.com',
            'gender' => 'male',
            'google_id' => 'google-secret-123',
            'day_reset_hour' => 3,
            'privacy_mask_default' => true,
        ]);
        $bystander = User::factory()->create([
            'name' => 'Bystander User',
            'email' => 'bystander@example.com',
            'gender' => 'female',
        ]);

        HealthProfile::create([
            'user_id' => $user->id,
            'consent' => true,
            'sections' => ['body' => ['birth_year' => 1980]],
            'section_dates' => ['body' => '2026-12-01'],
        ]);
        HealthProfile::create([
            'user_id' => $bystander->id,
            'consent' => true,
            'sections' => ['body' => ['birth_year' => 1995]],
            'section_dates' => ['body' => '2026-12-01'],
        ]);

        $report = HealthReport::create([
            'user_id' => $user->id,
            'report_date' => '2026-12-09',
            'status' => 'completed',
            'note' => ['en' => 'Steady day', 'mm' => 'ကောင်းမွန်သောနေ့'],
            'job_params' => json_encode(['internal' => 'secret-job-param']),
            'profile_snapshot' => ['summary' => 'snapshot-secret'],
        ]);
        HealthReportOrgan::create([
            'health_report_id' => $report->id,
            'organ_id' => 1,
            'ai_response' => ['name' => 'Brain', 'summary' => 'Rested'],
        ]);
        $bystanderReport = HealthReport::create([
            'user_id' => $bystander->id,
            'report_date' => '2026-12-09',
            'status' => 'completed',
        ]);

        $dailyQuestion = Question::where('category_type', 'Daily')->firstOrFail();
        $dailyOption = QuestionOption::where('question_id', $dailyQuestion->id)->first();
        UserAnswer::create([
            'user_id' => $user->id,
            'question_id' => $dailyQuestion->id,
            'option_id' => $dailyOption?->id,
            'answer_status' => 'answered',
            'answered_date' => '2026-12-09 08:00:00',
        ]);
        UserAnswer::create([
            'user_id' => $bystander->id,
            'question_id' => $dailyQuestion->id,
            'option_id' => $dailyOption?->id,
            'answer_status' => 'answered',
            'answered_date' => '2026-12-09 09:00:00',
        ]);

        $symptomQuestion = Question::where('category_type', 'Symptom')->with('organ')->firstOrFail();
        $symptomOption = QuestionOption::where('question_id', $symptomQuestion->id)->firstOrFail();
        $symptomReport = AiReport::create([
            'user_id' => $user->id,
            'answered_date' => '2026-12-08 12:00:00',
            'report_name' => 'Track - 1',
            'ai_response' => ['risk_level' => 'Good'],
        ]);
        UserAnswer::create([
            'user_id' => $user->id,
            'ai_report_id' => $symptomReport->id,
            'question_id' => $symptomQuestion->id,
            'option_id' => $symptomOption->id,
            'answer_status' => 'answered',
            'answered_date' => '2026-12-08 12:00:00',
        ]);
        AiReport::create([
            'user_id' => $bystander->id,
            'answered_date' => '2026-12-08 13:00:00',
            'report_name' => 'Track - Bystander',
            'ai_response' => ['risk_level' => 'Moderate'],
        ]);

        OpenSign::create([
            'user_id' => $user->id,
            'sign_code' => 'SIGN-FEV-01',
            'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => '2026-12-08',
        ]);
        OpenSign::create([
            'user_id' => $bystander->id,
            'sign_code' => 'SIGN-BYSTANDER',
            'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => '2026-12-08',
        ]);

        SmallStep::create([
            'user_id' => $user->id,
            'habit_code' => 'ACT-MOVE-01',
            'title_en' => 'Walk 15 mins',
            'title_mm' => '၁၅ မိနစ် လမ်းလျှောက်ပါ',
            'status' => SmallStep::STATUS_ACTIVE,
            'started_on' => '2026-12-05',
            'streak_7d' => 3,
            'recent_outcomes' => ['2026-12-08' => 'done'],
        ]);
        SmallStep::create([
            'user_id' => $bystander->id,
            'habit_code' => 'ACT-SLEEP-01',
            'title_en' => 'Bystander Step',
            'title_mm' => 'Bystander MM',
            'status' => SmallStep::STATUS_ACTIVE,
            'started_on' => '2026-12-05',
        ]);

        CaregiverShare::create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', 'raw-token-secret'),
            'label' => 'Sister',
            'expires_at' => now()->addDays(10),
        ]);
        CaregiverShare::create([
            'user_id' => $bystander->id,
            'token_hash' => hash('sha256', 'bystander-token-secret'),
            'label' => 'Bystander Helper',
            'expires_at' => now()->addDays(10),
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/account/export')->assertOk();

        $disposition = (string) $response->headers->get('Content-Disposition');
        $cacheControl = (string) $response->headers->get('Cache-Control');
        $this->assertStringContainsString('attachment;', $disposition);
        $this->assertStringContainsString('organtrack-export-', $disposition);
        $this->assertStringContainsString('no-store', $cacheControl);

        $json = $response->json();
        $raw = json_encode($json);

        $this->assertNotEmpty($json['exported_at']);
        $this->assertSame('Aung Kyaw', $json['account']['name']);
        $this->assertSame('aung@example.com', $json['account']['email']);
        $this->assertSame(3, $json['account']['day_reset_hour']);
        $this->assertTrue($json['account']['privacy_mask_default']);
        $this->assertTrue($json['account']['google_connected']);

        $this->assertSame(1980, $json['health_profile']['sections']['body']['birth_year']);
        $this->assertCount(1, $json['daily_reports']);
        $this->assertSame($report->id, $json['daily_reports'][0]['id']);
        $this->assertCount(1, $json['daily_reports'][0]['organs']);
        $this->assertArrayNotHasKey('job_params', $json['daily_reports'][0]);
        $this->assertArrayNotHasKey('profile_snapshot', $json['daily_reports'][0]);

        $this->assertCount(1, $json['daily_answers']);
        $this->assertCount(1, $json['symptom_reports']);
        $this->assertSame($symptomQuestion->organ->name, $json['symptom_reports'][0]['organ_name']);
        $this->assertCount(1, $json['open_signs']);
        $this->assertCount(1, $json['small_steps']);
        $this->assertCount(1, $json['caregiver_shares']);
        $this->assertSame('Sister', $json['caregiver_shares'][0]['label']);

        // Never expose secrets or bystander data
        foreach ([
            'password',
            'google_id',
            'remember_token',
            'token_hash',
            'personal_access_tokens',
            'google-secret-123',
            'raw-token-secret',
            'secret-job-param',
            'snapshot-secret',
            'bystander@example.com',
            'Bystander User',
            'Track - Bystander',
            'SIGN-BYSTANDER',
            'Bystander Step',
            'Bystander Helper',
        ] as $forbidden) {
            $this->assertStringNotContainsString($forbidden, $raw);
        }
        $this->assertNotSame($bystanderReport->id, $json['daily_reports'][0]['id']);
    }

    public function test_delete_account_for_password_user_validates_password_and_purges_all_user_data(): void
    {
        Storage::fake('public');

        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        $avatarPath = UploadedFile::fake()->createWithContent('avatar.png', $png)->store('profiles', 'public');
        $bystanderAvatarPath = UploadedFile::fake()->createWithContent('bystander.png', $png)->store('profiles', 'public');

        $user = User::factory()->create([
            'email' => 'delete.me@example.com',
            'password' => Hash::make('CorrectPass123!'),
            'image' => $avatarPath,
        ]);
        $bystander = User::factory()->create([
            'email' => 'keep.me@example.com',
            'password' => Hash::make('KeepPass123!'),
            'image' => $bystanderAvatarPath,
        ]);

        $user->createToken('mobile-token');
        $bystander->createToken('bystander-token');

        DB::table('password_reset_tokens')->insert([
            ['email' => $user->email, 'token' => 'reset-token-1', 'created_at' => now()],
            ['email' => $bystander->email, 'token' => 'reset-token-2', 'created_at' => now()],
        ]);

        HealthProfile::create(['user_id' => $user->id, 'consent' => true, 'sections' => ['body' => ['birth_year' => 1990]]]);
        HealthProfile::create(['user_id' => $bystander->id, 'consent' => true, 'sections' => ['body' => ['birth_year' => 1991]]]);

        $report = HealthReport::create(['user_id' => $user->id, 'report_date' => '2026-12-09', 'status' => 'completed']);
        HealthReportOrgan::create(['health_report_id' => $report->id, 'organ_id' => 1, 'ai_response' => ['name' => 'Brain']]);
        $bystanderReport = HealthReport::create(['user_id' => $bystander->id, 'report_date' => '2026-12-09', 'status' => 'completed']);
        HealthReportOrgan::create(['health_report_id' => $bystanderReport->id, 'organ_id' => 1, 'ai_response' => ['name' => 'Brain']]);

        $q = Question::firstOrFail();
        $opt = QuestionOption::where('question_id', $q->id)->first();
        UserAnswer::create([
            'user_id' => $user->id,
            'question_id' => $q->id,
            'option_id' => $opt?->id,
            'answer_status' => 'answered',
            'answered_date' => '2026-12-09 08:00:00',
        ]);
        UserAnswer::create([
            'user_id' => $bystander->id,
            'question_id' => $q->id,
            'option_id' => $opt?->id,
            'answer_status' => 'answered',
            'answered_date' => '2026-12-09 08:00:00',
        ]);

        AiReport::create(['user_id' => $user->id, 'answered_date' => '2026-12-09 08:00:00', 'ai_response' => ['risk_level' => 'Good']]);
        AiReport::create(['user_id' => $bystander->id, 'answered_date' => '2026-12-09 08:00:00', 'ai_response' => ['risk_level' => 'Good']]);

        OpenSign::create(['user_id' => $user->id, 'sign_code' => 'SIGN-1', 'status' => OpenSign::STATUS_ACTIVE, 'opened_on' => '2026-12-09']);
        OpenSign::create(['user_id' => $bystander->id, 'sign_code' => 'SIGN-2', 'status' => OpenSign::STATUS_ACTIVE, 'opened_on' => '2026-12-09']);

        SmallStep::create(['user_id' => $user->id, 'habit_code' => 'ACT-1', 'title_en' => 'Step 1', 'title_mm' => 'MM 1', 'status' => SmallStep::STATUS_ACTIVE, 'started_on' => '2026-12-09']);
        SmallStep::create(['user_id' => $bystander->id, 'habit_code' => 'ACT-2', 'title_en' => 'Step 2', 'title_mm' => 'MM 2', 'status' => SmallStep::STATUS_ACTIVE, 'started_on' => '2026-12-09']);

        CaregiverShare::create(['user_id' => $user->id, 'token_hash' => hash('sha256', 't1'), 'label' => 'L1']);
        CaregiverShare::create(['user_id' => $bystander->id, 'token_hash' => hash('sha256', 't2'), 'label' => 'L2']);

        OrganScoreHistory::create(['user_id' => $user->id, 'organ_id' => 1, 'report_date' => '2026-12-09', 'score' => 80]);
        OrganScoreHistory::create(['user_id' => $bystander->id, 'organ_id' => 1, 'report_date' => '2026-12-09', 'score' => 85]);

        Sanctum::actingAs($user);

        // Wrong password -> 422, user preserved
        $this->deleteJson('/api/account', ['current_password' => 'WrongPass'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['current_password']);

        $this->assertDatabaseHas('users', ['id' => $user->id]);
        Storage::disk('public')->assertExists($avatarPath);

        // Valid password -> 200, all user data & avatar deleted; bystander intact
        $this->deleteJson('/api/account', ['current_password' => 'CorrectPass123!'])
            ->assertOk()
            ->assertJsonPath('deleted', true);

        $this->assertDatabaseMissing('users', ['id' => $user->id]);
        $this->assertDatabaseMissing('personal_access_tokens', ['tokenable_id' => $user->id]);
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => $user->email]);
        $this->assertDatabaseMissing('health_profiles', ['user_id' => $user->id]);
        $this->assertDatabaseMissing('health_reports', ['user_id' => $user->id]);
        $this->assertDatabaseMissing('health_report_organs', ['health_report_id' => $report->id]);
        $this->assertDatabaseMissing('user_answers', ['user_id' => $user->id]);
        $this->assertDatabaseMissing('ai_reports', ['user_id' => $user->id]);
        $this->assertDatabaseMissing('user_open_signs', ['user_id' => $user->id]);
        $this->assertDatabaseMissing('user_small_steps', ['user_id' => $user->id]);
        $this->assertDatabaseMissing('user_caregiver_shares', ['user_id' => $user->id]);
        $this->assertDatabaseMissing('organ_score_histories', ['user_id' => $user->id]);
        Storage::disk('public')->assertMissing($avatarPath);

        // Bystander remains completely untouched
        $this->assertDatabaseHas('users', ['id' => $bystander->id]);
        $this->assertDatabaseHas('personal_access_tokens', ['tokenable_id' => $bystander->id]);
        $this->assertDatabaseHas('password_reset_tokens', ['email' => $bystander->email]);
        $this->assertDatabaseHas('health_profiles', ['user_id' => $bystander->id]);
        $this->assertDatabaseHas('health_reports', ['user_id' => $bystander->id]);
        $this->assertDatabaseHas('health_report_organs', ['health_report_id' => $bystanderReport->id]);
        $this->assertDatabaseHas('user_answers', ['user_id' => $bystander->id]);
        $this->assertDatabaseHas('ai_reports', ['user_id' => $bystander->id]);
        $this->assertDatabaseHas('user_open_signs', ['user_id' => $bystander->id]);
        $this->assertDatabaseHas('user_small_steps', ['user_id' => $bystander->id]);
        $this->assertDatabaseHas('user_caregiver_shares', ['user_id' => $bystander->id]);
        $this->assertDatabaseHas('organ_score_histories', ['user_id' => $bystander->id]);
        Storage::disk('public')->assertExists($bystanderAvatarPath);
    }

    public function test_delete_account_for_google_only_user_requires_delete_confirmation(): void
    {
        $googleUser = User::factory()->create([
            'password' => null,
            'google_id' => 'google-uid-999',
        ]);
        Sanctum::actingAs($googleUser);

        $this->deleteJson('/api/account', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['confirm_text']);

        $this->deleteJson('/api/account', ['confirm_text' => 'delete'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['confirm_text']);

        $this->assertDatabaseHas('users', ['id' => $googleUser->id]);

        $this->deleteJson('/api/account', ['confirm_text' => 'DELETE'])
            ->assertOk()
            ->assertJsonPath('deleted', true);

        $this->assertDatabaseMissing('users', ['id' => $googleUser->id]);
    }

    public function test_retired_legacy_score_and_chart_endpoints_return_404(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/latest-organ-status')->assertNotFound();
        $this->getJson('/api/organ-chart/1')->assertNotFound();
        $this->getJson('/api/organ-report/1')->assertNotFound();
        $this->getJson('/api/organ-report-specific/1')->assertNotFound();
        $this->postJson('/api/organ-report-specific/1/translate', ['date' => '2026-12-09'])->assertNotFound();
    }
}
