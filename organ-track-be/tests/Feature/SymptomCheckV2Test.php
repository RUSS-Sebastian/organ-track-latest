<?php

namespace Tests\Feature;

use App\Models\HealthProfile;
use App\Models\OpenSign;
use App\Models\SymptomCheck;
use App\Models\User;
use App\Services\AccountService;
use App\Services\ClinicSummaryService;
use App\Services\OpenSignService;
use Carbon\CarbonImmutable;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SymptomCheckV2Test extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        config([
            'services.openrouter.api_key' => 'test-key',
            'services.openrouter.url' => 'https://openrouter.example/api/v1/chat/completions',
            'services.openrouter.model' => 'test-model',
        ]);
    }

    private function makeUser(string $gender = 'female', string $lang = 'Eng'): User
    {
        return User::factory()->create([
            'gender' => $gender,
            'language_preference' => $lang,
            'email_verified_at' => now(),
        ]);
    }

    public function test_catalog_filters_topics_by_user_gender(): void
    {
        $male = $this->makeUser('male');
        $female = $this->makeUser('female');

        $maleCatalog = $this->actingAs($male)->getJson('/api/symptom-checks/catalog')->assertOk()->json();
        $maleTopics = array_column($maleCatalog['topics'], 'id');
        $this->assertContains('men_health', $maleTopics);
        $this->assertNotContains('women_health', $maleTopics);

        $femaleCatalog = $this->actingAs($female)->getJson('/api/symptom-checks/catalog')->assertOk()->json();
        $femaleTopics = array_column($femaleCatalog['topics'], 'id');
        $this->assertContains('women_health', $femaleTopics);
        $this->assertNotContains('men_health', $femaleTopics);
    }

    public function test_clinical_red_flag_tiers_never_downgrade(): void
    {
        $female = $this->makeUser('female');

        // 1. Tiredness + yellow eyes -> urgent_today
        $res1 = $this->actingAs($female)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['fever_general'],
            'topic_ids' => ['tiredness'],
            'urgent_check_ids' => ['TIRE_U1'],
        ])->assertCreated()->json();
        $this->assertSame('urgent_today', $res1['urgency_level']);

        // 2. Tiredness + very thirsty + frequent peeing -> urgent_today
        $res2 = $this->actingAs($female)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['fever_general'],
            'topic_ids' => ['tiredness'],
            'urgent_check_ids' => ['TIRE_U2'],
        ])->assertCreated()->json();
        $this->assertSame('urgent_today', $res2['urgency_level']);

        // 3. Dizziness + sudden severe spinning -> emergency_now
        $res3 = $this->actingAs($female)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['head_brain'],
            'topic_ids' => ['dizziness'],
            'emergency_check_ids' => ['DIZZ_E1'],
            'emergency_short_circuit' => true,
        ])->assertCreated()->json();
        $this->assertSame('emergency_now', $res3['urgency_level']);

        // 4. Heartburn + unable to swallow / GI bleed -> emergency_now
        $res4 = $this->actingAs($female)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['stomach_gut'],
            'topic_ids' => ['heartburn'],
            'emergency_check_ids' => ['HEART_E3'],
        ])->assertCreated()->json();
        $this->assertSame('emergency_now', $res4['urgency_level']);

        // 5. Stomach + diabetic vomiting (STOM_E2) & green vomit (STOM_E3) -> emergency_now
        $res5 = $this->actingAs($female)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['stomach_gut'],
            'topic_ids' => ['stomach_gut'],
            'emergency_check_ids' => ['STOM_E2', 'STOM_E3'],
        ])->assertCreated()->json();
        $this->assertSame('emergency_now', $res5['urgency_level']);

        // 6. Urine + pregnant burning -> urgent_today (and sensitive = true)
        $res6 = $this->actingAs($female)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['urine_private'],
            'topic_ids' => ['urine_bladder'],
            'urgent_check_ids' => ['URIN_U2'],
        ])->assertCreated()->json();
        $this->assertSame('urgent_today', $res6['urgency_level']);
        $this->assertTrue($res6['sensitive']);

        // 7. Urine + peeing much less -> urgent_today
        $res7 = $this->actingAs($female)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['urine_private'],
            'topic_ids' => ['urine_bladder'],
            'urgent_check_ids' => ['URIN_U1'],
        ])->assertCreated()->json();
        $this->assertSame('urgent_today', $res7['urgency_level']);
    }

    public function test_fever_dip_then_worse_triggers_emergency_and_opens_fever_watch(): void
    {
        $user = $this->makeUser('male');

        $res = $this->actingAs($user)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['fever_general'],
            'topic_ids' => ['fever'],
            'duration' => '2_6_days',
            'severity' => 'moderate',
            'trend' => 'better_then_worse',
        ])->assertCreated()->json();

        $this->assertSame('emergency_now', $res['urgency_level']);
        $this->assertDatabaseHas('user_open_signs', [
            'user_id' => $user->id,
            'sign_code' => 'SIGN-FEVER-01',
            'status' => OpenSign::STATUS_FEVER_WATCH,
            'source' => OpenSign::SOURCE_SYMPTOM_CHECK,
            'symptom_check_id' => $res['id'],
        ]);
    }

    public function test_not_sure_on_emergency_and_severe_worsening_never_yield_watch(): void
    {
        $user = $this->makeUser('male');

        $notSure = $this->actingAs($user)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['head_brain'],
            'topic_ids' => ['headache'],
            'emergency_not_sure' => true,
            'duration' => 'today',
            'severity' => 'mild',
            'trend' => 'staying_same',
        ])->assertCreated()->json();
        $this->assertSame('urgent_today', $notSure['urgency_level']);

        $severeWorse = $this->actingAs($user)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['back_joints'],
            'topic_ids' => ['back_neck'],
            'duration' => 'today',
            'severity' => 'severe',
            'trend' => 'getting_worse',
        ])->assertCreated()->json();
        $this->assertSame('urgent_today', $severeWorse['urgency_level']);
    }

    public function test_high_risk_profile_raises_caution_without_storing_profile_snapshot(): void
    {
        $user = $this->makeUser('female');
        HealthProfile::create([
            'user_id' => $user->id,
            'consent' => true,
            'sections' => [
                'conditions' => [
                    'diabetes' => ['status' => 'yes'],
                ],
            ],
            'section_dates' => ['conditions' => '2026-12-10'],
        ]);

        $res = $this->actingAs($user)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['stomach_gut'],
            'topic_ids' => ['heartburn'],
            'duration' => 'today',
            'severity' => 'mild',
            'trend' => 'staying_same',
        ])->assertCreated()->json();

        $this->assertSame('urgent_today', $res['urgency_level']);
        $check = SymptomCheck::findOrFail($res['id']);
        $this->assertArrayNotHasKey('profile_snapshot', $check->answers_snapshot);
        $this->assertArrayNotHasKey('profile_snapshot', $check->triage_result);
    }

    public function test_daily_reconcile_preserves_symptom_check_open_signs_and_saw_doctor_closes_them(): void
    {
        $user = $this->makeUser('male');

        $res = $this->actingAs($user)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['chest_heart'],
            'topic_ids' => ['palpitations'],
            'emergency_check_ids' => ['PALP_E1'],
            'emergency_short_circuit' => true,
        ])->assertCreated()->json();

        $this->assertDatabaseHas('user_open_signs', [
            'user_id' => $user->id,
            'sign_code' => 'SCV2#PALP_E1',
            'source' => OpenSign::SOURCE_SYMPTOM_CHECK,
            'symptom_check_id' => $res['id'],
            'status' => OpenSign::STATUS_ACTIVE,
        ]);

        // Revising Daily Check-in on the same date with zero warnings must NOT delete the /track v2 open sign.
        app(OpenSignService::class)->reconcileSameDay($user, [], '2026-12-13');

        $this->assertDatabaseHas('user_open_signs', [
            'user_id' => $user->id,
            'sign_code' => 'SCV2#PALP_E1',
            'status' => OpenSign::STATUS_ACTIVE,
        ]);

        // Marking "I saw a doctor" resolves both the symptom check and its linked open signs.
        $sawRes = $this->actingAs($user)->postJson("/api/symptom-checks/{$res['id']}/saw-doctor", [
            'resolved_date' => '2026-12-13',
        ])->assertOk()->json();

        $this->assertSame(SymptomCheck::STATUS_RESOLVED, $sawRes['status']);
        $this->assertNotNull($sawRes['saw_doctor_at']);
        $this->assertDatabaseHas('user_open_signs', [
            'user_id' => $user->id,
            'sign_code' => 'SCV2#PALP_E1',
            'status' => OpenSign::STATUS_CLINIC_SEEN,
            'resolved_on' => '2026-12-13',
        ]);
    }

    public function test_ai_guidance_filters_en_mm_water_and_nsaid_advice_suppresses_comfort_on_emergency_and_retries(): void
    {
        $user = $this->makeUser('male', 'Bur');

        $emergencyCheck = $this->actingAs($user)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['chest_heart'],
            'topic_ids' => ['palpitations'],
            'emergency_check_ids' => ['PALP_E1'],
            'emergency_short_circuit' => true,
        ])->assertCreated()->json();

        // First call fails -> ai_status becomes failed and returns 503
        Http::fake([
            'https://openrouter.example/*' => Http::sequence()
                ->push(['error' => 'upstream error'], 500)
                ->push([
                    'choices' => [[
                        'message' => [
                            'content' => json_encode([
                                'summary' => 'အရေးပေါ် စစ်ဆေးရန် လိုအပ်ပါသည်။',
                                'tell_doctor' => [
                                    'ရင်တုန်ခြင်းနှင့် ရင်ဘတ်အောင့်ခြင်း',
                                    'ရေများများသောက်ပါ',
                                ],
                                'comfort_tips' => ['အနားယူပါ', 'ibuprofen သောက်ပါ'],
                                'watch_for' => ['သတိလစ်ခြင်း', 'ဆေးစပ်သောက်ပါ'],
                            ], JSON_UNESCAPED_UNICODE),
                        ],
                    ]],
                ], 200)
                ->push([
                    'choices' => [[
                        'message' => [
                            'content' => json_encode([
                                'summary' => 'Needs emergency care now.',
                                'tell_doctor' => ['Racing heart with chest pain'],
                                'comfort_tips' => ['Drink plenty of water'],
                                'watch_for' => ['Fainting'],
                            ]),
                        ],
                    ]],
                ], 200),
        ]);

        $this->actingAs($user)
            ->postJson("/api/symptom-checks/{$emergencyCheck['id']}/guidance", ['lang' => 'mm'])
            ->assertStatus(503)
            ->assertJsonPath('ai_status', SymptomCheck::AI_FAILED);

        // Retry succeeds, filters Burmese water + ဆေးစပ်, and forces comfort_tips = [] on emergency_now.
        $retry = $this->actingAs($user)
            ->postJson("/api/symptom-checks/{$emergencyCheck['id']}/guidance", ['lang' => 'mm'])
            ->assertOk()
            ->json();

        $this->assertSame(SymptomCheck::AI_READY, $retry['ai_status']);
        $this->assertSame(['ရင်တုန်ခြင်းနှင့် ရင်ဘတ်အောင့်ခြင်း'], $retry['guidance']['tell_doctor']);
        $this->assertSame([], $retry['guidance']['comfort_tips']);
        $this->assertSame(['သတိလစ်ခြင်း'], $retry['guidance']['watch_for']);

        // Lazy translate to English also filters water & keeps comfort_tips empty.
        $tr = $this->actingAs($user)
            ->postJson("/api/symptom-checks/{$emergencyCheck['id']}/translate", ['target_lang' => 'en'])
            ->assertOk()
            ->json();

        $this->assertSame([], $tr['guidance']['comfort_tips']);
        $this->assertSame('Needs emergency care now.', $tr['guidance']['summary']);
    }

    public function test_non_emergency_ai_guidance_filters_english_water_and_nsaid_while_keeping_safe_comfort_tips(): void
    {
        $user = $this->makeUser('male', 'Eng');

        // Non-emergency check still gets comfort_tips with English water/NSAID filtered out.
        $monitorCheck = $this->actingAs($user)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['head_brain'],
            'topic_ids' => ['headache'],
            'duration' => 'today',
            'severity' => 'mild',
            'trend' => 'staying_same',
        ])->assertCreated()->json();

        Http::fake([
            'https://openrouter.example/*' => Http::response([
                'choices' => [[
                    'message' => [
                        'content' => json_encode([
                            'summary' => 'Mild headache noticed today. Not a medical diagnosis.',
                            'tell_doctor' => ['Started today'],
                            'comfort_tips' => [
                                'Rest in a quiet darkened room',
                                'Drink plenty of water to stay hydrated',
                                'Take ibuprofen 400mg',
                            ],
                            'watch_for' => ['Sudden worst pain'],
                        ]),
                    ],
                ]],
            ], 200),
        ]);

        $nonEmerg = $this->actingAs($user)
            ->postJson("/api/symptom-checks/{$monitorCheck['id']}/guidance", ['lang' => 'en'])
            ->assertOk()
            ->json();

        $this->assertSame(['Rest in a quiet darkened room'], $nonEmerg['guidance']['comfort_tips']);
    }

    public function test_wrapped_json_without_comfort_tips_succeeds_for_emergency_guidance(): void
    {
        $user = $this->makeUser('male', 'Eng');

        // Wrapped JSON with missing comfort_tips on an emergency still succeeds cleanly.
        $emerg = $this->actingAs($user)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['chest_heart'],
            'topic_ids' => ['palpitations'],
            'emergency_check_ids' => ['PALP_E1'],
            'emergency_short_circuit' => true,
        ])->assertCreated()->json();

        Http::fake([
            'https://openrouter.example/*' => Http::response([
                'choices' => [[
                    'message' => [
                        'content' => "Here is the guidance:\n".json_encode([
                            'summary' => 'Needs emergency evaluation now. Not a diagnosis.',
                            'tell_doctor' => ['Palpitations with emergency flag'],
                            'watch_for' => ['Chest pain'],
                        ]),
                    ],
                ]],
            ], 200),
        ]);

        $emergRes = $this->actingAs($user)
            ->postJson("/api/symptom-checks/{$emerg['id']}/guidance", ['lang' => 'en'])
            ->assertOk()
            ->json();

        $this->assertSame([], $emergRes['guidance']['comfort_tips']);
        $this->assertSame(['Palpitations with emergency flag'], $emergRes['guidance']['tell_doctor']);
    }

    public function test_clinic_summary_and_account_export_delete_and_idor_scope(): void
    {
        $owner = $this->makeUser('female');
        $other = $this->makeUser('female');

        $created = $this->actingAs($owner)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['urine_private'],
            'topic_ids' => ['urine_bladder'],
            'urgent_check_ids' => ['URIN_U2'],
        ])->assertCreated()->json();

        // Ownership / IDOR protection for another user
        $this->actingAs($other)->getJson("/api/symptom-checks/{$created['id']}")->assertNotFound();
        $this->actingAs($other)->postJson("/api/symptom-checks/{$created['id']}/guidance")->assertNotFound();
        $this->actingAs($other)->postJson("/api/symptom-checks/{$created['id']}/translate", ['target_lang' => 'mm'])->assertNotFound();
        $this->actingAs($other)->postJson("/api/symptom-checks/{$created['id']}/saw-doctor")->assertNotFound();
        $this->actingAs($other)->putJson("/api/symptom-checks/{$created['id']}", ['title' => 'Nope'])->assertNotFound();
        $this->actingAs($other)->deleteJson("/api/symptom-checks/{$created['id']}")->assertNotFound();

        // ClinicSummaryService includes sensitive v2 check & deduped warning
        $summary = app(ClinicSummaryService::class)->build($owner, CarbonImmutable::parse('2026-12-13'), 30);
        $this->assertNotEmpty($summary['recent_symptom_checks']);
        $this->assertTrue($summary['recent_symptom_checks'][0]['sensitive']);
        $this->assertSame('urgent_today', $summary['recent_symptom_checks'][0]['urgency_level']);
        $this->assertTrue(collect($summary['recent_warnings'])->contains(fn ($w) => ($w['sign_code'] ?? '') === 'SCV2#URIN_U2' && $w['sensitive'] === true));

        // Account export & delete
        $export = app(AccountService::class)->exportForUser($owner);
        $this->assertCount(1, $export['symptom_checks']);

        app(AccountService::class)->deleteAccount($owner);
        $this->assertDatabaseMissing('symptom_checks', ['id' => $created['id']]);
    }

    public function test_escalated_emergency_check_preserves_emergency_now_on_still_there_and_stays_isolated_across_multiple_checks(): void
    {
        $user = $this->makeUser('female');

        // Two separate fever checks that escalate via better_then_worse -> emergency_now (SCV2#ESCALATED#<id>)
        $check1 = $this->actingAs($user)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['fever_general'],
            'topic_ids' => ['fever'],
            'duration' => '2_6_days',
            'severity' => 'moderate',
            'trend' => 'better_then_worse',
        ])->assertCreated()->json();

        $check2 = $this->actingAs($user)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-13',
            'area_ids' => ['head_brain', 'fever_general'],
            'topic_ids' => ['headache', 'fever'],
            'duration' => '2_6_days',
            'severity' => 'severe',
            'trend' => 'better_then_worse',
        ])->assertCreated()->json();

        $this->assertSame('emergency_now', $check1['urgency_level']);
        $this->assertSame('emergency_now', $check2['urgency_level']);

        $sign1 = OpenSign::where('symptom_check_id', $check1['id'])
            ->where('sign_code', 'SCV2#ESCALATED#'.$check1['id'])
            ->firstOrFail();
        $sign2 = OpenSign::where('symptom_check_id', $check2['id'])
            ->where('sign_code', 'SCV2#ESCALATED#'.$check2['id'])
            ->firstOrFail();
        $this->assertNotSame($sign1->id, $sign2->id);

        // Next day: answering "still_there" must keep emergency_now (never downgrade to urgent_today)
        $followUpWarnings = app(OpenSignService::class)->applyFollowUps($user, [
            ['id' => $sign1->id, 'answer' => 'still_there'],
            ['id' => $sign2->id, 'answer' => 'still_there'],
        ], '2026-12-14');

        $this->assertCount(2, $followUpWarnings);
        $this->assertSame(['emergency_now', 'emergency_now'], array_column($followUpWarnings, 'level'));

        // Marking check1 "I saw a doctor" must NOT close check2's escalated sign
        $this->actingAs($user)->postJson("/api/symptom-checks/{$check1['id']}/saw-doctor")->assertOk();
        $this->assertSame(OpenSign::STATUS_CLINIC_SEEN, $sign1->fresh()->status);
        $this->assertSame(OpenSign::STATUS_ACTIVE, $sign2->fresh()->status);
    }

    public function test_mouth_teeth_and_breast_health_topics_triage_and_gender_filter(): void
    {
        $female = $this->makeUser('female');
        $male = $this->makeUser('male');

        $femaleTopics = collect($this->actingAs($female)->getJson('/api/symptom-checks/catalog')->assertOk()->json('topics'))->pluck('id')->all();
        $maleTopics = collect($this->actingAs($male)->getJson('/api/symptom-checks/catalog')->assertOk()->json('topics'))->pluck('id')->all();

        $this->assertContains('mouth_teeth', $femaleTopics);
        $this->assertContains('mouth_teeth', $maleTopics);
        $this->assertContains('breast_health', $femaleTopics);
        $this->assertNotContains('breast_health', $maleTopics);

        // Mouth emergency: bleeding gums after recent fever -> emergency_now
        $mouthEmergency = $this->actingAs($male)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-15',
            'area_ids' => ['head_brain'],
            'topic_ids' => ['mouth_teeth'],
            'emergency_check_ids' => ['MOUTH_E3'],
            'emergency_short_circuit' => true,
        ])->assertCreated();
        $this->assertSame('emergency_now', $mouthEmergency->json('urgency_level'));

        // Breast urgent: new breast lump -> within_2_weeks and marked sensitive
        $breastCheck = $this->actingAs($female)->postJson('/api/symptom-checks', [
            'checked_date' => '2026-12-15',
            'area_ids' => ['women_men'],
            'topic_ids' => ['breast_health'],
            'urgent_check_ids' => ['BREAST_U2'],
            'duration' => '2_6_days',
            'severity' => 'mild',
            'trend' => 'staying_same',
        ])->assertCreated();
        $this->assertSame('within_2_weeks', $breastCheck->json('urgency_level'));
        $this->assertTrue($breastCheck->json('sensitive'));
    }
}
