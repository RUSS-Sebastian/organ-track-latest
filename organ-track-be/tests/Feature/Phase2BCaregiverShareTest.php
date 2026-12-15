<?php

namespace Tests\Feature;

use App\Models\CaregiverShare;
use App\Models\HealthProfile;
use App\Models\HealthReport;
use App\Models\OpenSign;
use App\Models\Question;
use App\Models\SmallStep;
use App\Models\User;
use App\Models\UserAnswer;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class Phase2BCaregiverShareTest extends TestCase
{
    use RefreshDatabase;

    private const TODAY = '2027-02-15';

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        $this->travelTo(self::TODAY.' 10:00:00');
        $this->user = User::factory()->create([
            'name' => 'Daw Aye',
            'email' => 'daw.aye.secret@example.com',
            'gender' => 'female',
        ]);
    }

    private function saveAnswer(User $user, string $code, string $date, ?int $optNo = null, ?string $value = null): void
    {
        $q = Question::with('options')->where('code', $code)->firstOrFail();
        $optId = $optNo === null ? null : (int) $q->options->firstWhere('option_no', $optNo)->id;

        UserAnswer::create([
            'user_id' => $user->id,
            'question_id' => $q->id,
            'option_id' => $optId,
            'answer_value' => $value,
            'answer_status' => 'answered',
            'answered_date' => $date.' 09:00:00',
        ]);
    }

    public function test_unauthenticated_access_to_caregiver_shares_returns_401(): void
    {
        $this->getJson('/api/caregiver/shares')->assertUnauthorized();
        $this->postJson('/api/caregiver/shares', ['label' => 'Daughter'])->assertUnauthorized();
        $this->deleteJson('/api/caregiver/shares/1')->assertUnauthorized();
    }

    public function test_create_share_hashes_token_and_never_exposes_plaintext_again(): void
    {
        Sanctum::actingAs($this->user);

        $res = $this->postJson('/api/caregiver/shares', [
            'label' => 'Daughter Su',
            'expires_in_days' => 30,
        ])->assertStatus(201);

        $data = $res->json();
        $rawToken = $data['token'];

        $this->assertSame(48, strlen($rawToken));
        $this->assertSame('/caregiver/'.$rawToken, $data['share_path']);
        $this->assertSame('Daughter Su', $data['share']['label']);
        $this->assertTrue($data['share']['is_active']);
        $this->assertArrayNotHasKey('token_hash', $data['share']);

        $row = CaregiverShare::findOrFail($data['share']['id']);
        $this->assertSame(hash('sha256', $rawToken), $row->token_hash);
        $this->assertNotSame($rawToken, $row->token_hash);
        $this->assertNotNull($row->expires_at);

        // Listing never exposes token_hash or raw token
        $list = $this->getJson('/api/caregiver/shares')->assertOk()->json();
        $this->assertCount(1, $list['shares']);
        $this->assertSame(5, $list['max_active']);
        $this->assertArrayNotHasKey('token_hash', $list['shares'][0]);
        $this->assertArrayNotHasKey('token', $list['shares'][0]);
        $this->assertStringNotContainsString($rawToken, json_encode($list));
    }

    public function test_max_five_active_shares_enforced_and_revoking_frees_slot(): void
    {
        Sanctum::actingAs($this->user);

        // Create an expired share — should NOT count toward the 5 active limit
        CaregiverShare::create([
            'user_id' => $this->user->id,
            'token_hash' => hash('sha256', 'expired-token-seed'),
            'label' => 'Old Expired',
            'expires_at' => now()->subDay(),
        ]);

        $createdIds = [];
        for ($i = 1; $i <= 5; $i++) {
            $createdIds[] = $this->postJson('/api/caregiver/shares', [
                'label' => "Helper {$i}",
            ])->assertStatus(201)->json('share.id');
        }

        // 6th active share fails with 422
        $this->postJson('/api/caregiver/shares', [
            'label' => 'Helper 6',
        ])->assertStatus(422)->assertJsonValidationErrors(['label']);

        // Revoking one allows creating another
        $this->deleteJson('/api/caregiver/shares/'.$createdIds[0])
            ->assertOk()
            ->assertJsonPath('revoked', true);

        $this->postJson('/api/caregiver/shares', [
            'label' => 'Helper 6',
        ])->assertStatus(201)->assertJsonPath('share.label', 'Helper 6');
    }

    public function test_public_view_returns_weekly_summary_and_updates_last_viewed_at(): void
    {
        // 3 check-in days within last 7 days (02-12, 02-13, 02-14), plus 1 outside 7 days (02-01)
        foreach (['2027-02-01', '2027-02-12', '2027-02-13', '2027-02-14'] as $d) {
            HealthReport::create([
                'user_id' => $this->user->id,
                'report_date' => $d,
                'status' => 'completed',
            ]);
            // ACT-FOOD-05 option 4 (Watch/harms) + ACT-FOOD-01 >= 5 portions (Helping)
            $this->saveAnswer($this->user, 'ACT-FOOD-05', $d, 4);
            $this->saveAnswer($this->user, 'ACT-FOOD-01', $d, null, '5');
        }

        // Non-sensitive active small step with 4 done days in the last 7 days
        SmallStep::create([
            'user_id' => $this->user->id,
            'habit_code' => 'ACT-MOVE-01',
            'title_en' => 'Take a 15-minute brisk walk',
            'title_mm' => '၁၅ မိနစ် လမ်းလျှောက်ပါ',
            'status' => SmallStep::STATUS_ACTIVE,
            'started_on' => '2027-02-10',
            'streak_7d' => 4,
            'recent_outcomes' => [
                '2027-02-11' => SmallStep::OUTCOME_DONE,
                '2027-02-12' => SmallStep::OUTCOME_DONE,
                '2027-02-13' => SmallStep::OUTCOME_DONE,
                '2027-02-14' => SmallStep::OUTCOME_DONE,
            ],
        ]);

        Sanctum::actingAs($this->user);
        $created = $this->postJson('/api/caregiver/shares', [
            'label' => 'Son Ko Min',
            'expires_in_days' => 7,
        ])->assertStatus(201)->json();

        $token = $created['token'];
        $shareId = $created['share']['id'];
        $this->assertNull(CaregiverShare::findOrFail($shareId)->last_viewed_at);

        // Public view works without authentication
        $res = $this->getJson('/api/caregiver/view/'.$token.'?tz=Asia/Yangon')->assertOk();
        $json = $res->json();

        $this->assertSame('Daw Aye', $json['display_name']);
        $this->assertSame('Son Ko Min', $json['label']);
        $this->assertSame(self::TODAY, $json['generated_on']);
        $this->assertSame(7, $json['window_days']);
        $this->assertSame(3, $json['check_in_days']);
        $this->assertGreaterThan(0, $json['organs_to_watch_count']);
        $this->assertGreaterThan(0, $json['organs_helping_count']);
        $this->assertSame(0, $json['open_signs_count']);
        $this->assertFalse($json['has_urgent_warning']);
        $this->assertFalse($json['needs_doctor_visit_note']);
        $this->assertSame([
            'title_en' => 'Take a 15-minute brisk walk',
            'title_mm' => '၁၅ မိနစ် လမ်းလျှောက်ပါ',
            'streak_7d' => 4,
        ], $json['small_step']);
        $this->assertStringContainsString('not a medical diagnosis', $json['disclaimer_en']);
        $this->assertNotEmpty($json['disclaimer_mm']);

        $this->assertNotNull(CaregiverShare::findOrFail($shareId)->last_viewed_at);
    }

    public function test_strict_privacy_hides_sensitive_profile_steps_and_open_sign_details(): void
    {
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => [
                'conditions' => [
                    'diabetes' => ['status' => 'yes'],
                    'hypertension' => ['status' => 'yes'],
                ],
                'medicines' => [
                    'insulin' => ['status' => 'yes', 'detail' => 'Glargine 10u'],
                ],
                'allergies' => [
                    'penicillin' => ['status' => 'yes', 'reaction' => 'anaphylaxis'],
                ],
                'sex_health' => [
                    'pregnant' => 'yes',
                    'pregnancy_weeks' => 24,
                ],
                'organs' => [
                    'gallbladder_removed' => true,
                ],
            ],
        ]);

        // Sensitive small step (ACT-TOB-01) must be omitted
        SmallStep::create([
            'user_id' => $this->user->id,
            'habit_code' => 'ACT-TOB-01',
            'title_en' => 'Delay your first cigarette or cheroot by 1 hour today',
            'title_mm' => 'ဆေးလိပ် လျှော့သောက်ပါ',
            'status' => SmallStep::STATUS_ACTIVE,
            'started_on' => '2027-02-10',
            'streak_7d' => 2,
        ]);

        // Active unsnoozed urgent OpenSign — must only surface counts/boolean flags, never sign code/label
        OpenSign::create([
            'user_id' => $this->user->id,
            'sign_code' => 'SIGN-WEEK-01#4',
            'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => '2027-02-14',
        ]);

        Sanctum::actingAs($this->user);
        $token = $this->postJson('/api/caregiver/shares', ['label' => 'Family'])
            ->assertStatus(201)
            ->json('token');

        $publicRes = $this->getJson('/api/caregiver/view/'.$token)->assertOk();
        $json = $publicRes->json();
        $rawBody = json_encode($json);

        $this->assertNull($json['small_step']);
        $this->assertSame(1, $json['open_signs_count']);
        $this->assertTrue($json['has_urgent_warning']);
        $this->assertTrue($json['needs_doctor_visit_note']);

        // Never leak email, user_id, conditions, medicines, allergies, pregnancy, removed organ, sensitive step, or sign code/label
        $this->assertArrayNotHasKey('email', $json);
        $this->assertArrayNotHasKey('user_id', $json);
        foreach ([
            'daw.aye.secret@example.com',
            'diabetes',
            'hypertension',
            'insulin',
            'Glargine',
            'penicillin',
            'anaphylaxis',
            'pregnant',
            'gallbladder',
            'ACT-TOB-01',
            'cigarette',
            'cheroot',
            'SIGN-WEEK-01',
            'Yellow eyes',
        ] as $forbidden) {
            $this->assertStringNotContainsStringIgnoringCase($forbidden, $rawBody);
        }
    }

    public function test_snoozed_open_sign_is_excluded_from_urgent_warning_counts(): void
    {
        OpenSign::create([
            'user_id' => $this->user->id,
            'sign_code' => 'TREND-BP-01B#905',
            'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => '2027-02-10',
            'snoozed_until' => '2027-03-10',
        ]);

        Sanctum::actingAs($this->user);
        $token = $this->postJson('/api/caregiver/shares', ['label' => 'Caregiver'])
            ->assertStatus(201)
            ->json('token');

        $json = $this->getJson('/api/caregiver/view/'.$token)->assertOk()->json();

        $this->assertSame(0, $json['open_signs_count']);
        $this->assertFalse($json['has_urgent_warning']);
        $this->assertFalse($json['needs_doctor_visit_note']);
    }

    public function test_invalid_expired_and_revoked_shares_all_return_404(): void
    {
        Sanctum::actingAs($this->user);

        // 1. Invalid token -> 404
        $this->getJson('/api/caregiver/view/not-a-valid-token-at-all')->assertStatus(404);

        // 2. Expired share -> 404
        $expiredToken = 'expired_'.bin2hex(random_bytes(16));
        CaregiverShare::create([
            'user_id' => $this->user->id,
            'token_hash' => hash('sha256', $expiredToken),
            'label' => 'Expired Link',
            'expires_at' => now()->subMinute(),
        ]);
        $this->getJson('/api/caregiver/view/'.$expiredToken)->assertStatus(404);

        // 3. Revoked share -> 404
        $created = $this->postJson('/api/caregiver/shares', ['label' => 'Temporary'])->assertStatus(201)->json();
        $this->deleteJson('/api/caregiver/shares/'.$created['share']['id'])->assertOk();
        $this->getJson('/api/caregiver/view/'.$created['token'])->assertStatus(404);
    }

    public function test_other_user_cannot_revoke_another_users_share(): void
    {
        Sanctum::actingAs($this->user);
        $shareId = $this->postJson('/api/caregiver/shares', ['label' => 'Private Link'])
            ->assertStatus(201)
            ->json('share.id');

        $otherUser = User::factory()->create(['gender' => 'male']);
        Sanctum::actingAs($otherUser);

        $this->deleteJson('/api/caregiver/shares/'.$shareId)->assertStatus(404);
        $this->assertTrue(CaregiverShare::findOrFail($shareId)->isActive());
    }

    public function test_index_returns_bilingual_weekly_summary_texts_cleanly(): void
    {
        HealthReport::create([
            'user_id' => $this->user->id,
            'report_date' => self::TODAY,
            'status' => 'completed',
        ]);

        SmallStep::create([
            'user_id' => $this->user->id,
            'habit_code' => 'ACT-SLEEP-01',
            'title_en' => 'Sleep 20 minutes earlier',
            'title_mm' => 'မိနစ် ၂၀ စောအိပ်ပါ',
            'status' => SmallStep::STATUS_ACTIVE,
            'started_on' => '2027-02-14',
            'streak_7d' => 2,
        ]);

        Sanctum::actingAs($this->user);
        $list = $this->getJson('/api/caregiver/shares')->assertOk()->json();

        $this->assertStringContainsString('Daw Aye', $list['weekly_text_en']);
        $this->assertStringContainsString('1/7', $list['weekly_text_en']);
        $this->assertStringContainsString('Sleep 20 minutes earlier', $list['weekly_text_en']);
        $this->assertStringContainsString('not a medical diagnosis', $list['weekly_text_en']);

        $this->assertStringContainsString('Daw Aye', $list['weekly_text_mm']);
        $this->assertStringContainsString('1/7', $list['weekly_text_mm']);
        $this->assertStringContainsString('မိနစ် ၂၀ စောအိပ်ပါ', $list['weekly_text_mm']);
        $this->assertStringContainsString('ရောဂါရှာဖွေချက် မဟုတ်ပါ', $list['weekly_text_mm']);
    }

    public function test_public_view_recalculates_stale_small_step_streak_and_matches_home_snooze_boundary(): void
    {
        // Active small step whose stored streak_7d is stale (5), but all outcomes are > 14 days old.
        SmallStep::create([
            'user_id' => $this->user->id,
            'habit_code' => 'ACT-MOVE-01',
            'title_en' => 'Take a 15-minute brisk walk',
            'title_mm' => '၁၅ မိနစ် လမ်းလျှောက်ပါ',
            'status' => SmallStep::STATUS_ACTIVE,
            'started_on' => '2027-01-10',
            'streak_7d' => 5,
            'recent_outcomes' => [
                '2027-01-15' => SmallStep::OUTCOME_DONE,
                '2027-01-16' => SmallStep::OUTCOME_DONE,
                '2027-01-17' => SmallStep::OUTCOME_DONE,
                '2027-01-18' => SmallStep::OUTCOME_DONE,
                '2027-01-19' => SmallStep::OUTCOME_DONE,
            ],
        ]);

        // Chronic open sign snoozed through today (snoozed_until === today) must remain hidden on Caregiver view.
        $sign = OpenSign::create([
            'user_id' => $this->user->id,
            'sign_code' => 'TREND-BP-01B#904',
            'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => '2027-01-15',
            'snoozed_until' => self::TODAY,
        ]);

        Sanctum::actingAs($this->user);
        $token = $this->postJson('/api/caregiver/shares', ['label' => 'Family'])
            ->assertStatus(201)
            ->json('token');

        $resToday = $this->getJson('/api/caregiver/view/'.$token.'?tz=Asia/Yangon')->assertOk()->json();
        $this->assertSame(0, $resToday['small_step']['streak_7d']);
        $this->assertSame(0, $resToday['open_signs_count']);
        $this->assertFalse($resToday['has_urgent_warning']);

        // Once snoozed_until is strictly before today (yesterday), Caregiver view counts it as active.
        $sign->update(['snoozed_until' => '2027-02-14']);
        $resExpired = $this->getJson('/api/caregiver/view/'.$token.'?tz=Asia/Yangon')->assertOk()->json();
        $this->assertSame(1, $resExpired['open_signs_count']);
        $this->assertTrue($resExpired['has_urgent_warning']);
    }
}
