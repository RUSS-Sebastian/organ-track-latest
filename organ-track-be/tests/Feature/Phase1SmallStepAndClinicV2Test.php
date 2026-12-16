<?php

namespace Tests\Feature;

use App\Models\HealthProfile;
use App\Models\OpenSign;
use App\Models\Organ;
use App\Models\Question;
use App\Models\SmallStep;
use App\Models\User;
use App\Models\UserAnswer;
use App\Services\NumericWarningService;
use App\Services\OpenSignService;
use Carbon\CarbonImmutable;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class Phase1SmallStepAndClinicV2Test extends TestCase
{
    use RefreshDatabase;

    private const TODAY = '2027-02-15';

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        $this->user = User::factory()->create(['gender' => 'female']);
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

    public function test_small_step_endpoints_require_auth_and_validate_inputs(): void
    {
        $this->getJson('/api/small-step/today?today='.self::TODAY)->assertUnauthorized();
        $this->putJson('/api/small-step', ['title_en' => 'Walk'])->assertUnauthorized();
        $this->postJson('/api/small-step/check', ['status' => 'done'])->assertUnauthorized();

        Sanctum::actingAs($this->user);

        $this->getJson('/api/small-step/today?today=2027-02-30')->assertStatus(422);
        $this->putJson('/api/small-step', ['title_en' => ''])->assertStatus(422);
        $this->postJson('/api/small-step/check', ['status' => 'maybe'])->assertStatus(422);
        $this->postJson('/api/small-step/check', ['status' => 'done', 'date' => self::TODAY])->assertNotFound();
    }

    public function test_small_step_suggestions_prioritize_watch_habits_and_fallback_to_universal_steps(): void
    {
        Sanctum::actingAs($this->user);

        // New user gets 3 universal steps and no active step
        $empty = $this->getJson('/api/small-step/today?today='.self::TODAY)->assertOk()->json();
        $this->assertNull($empty['active']);
        $this->assertCount(3, $empty['suggestions']);
        $this->assertEqualsCanonicalizing(
            ['ACT-MOVE-01', 'ACT-SLEEP-01', 'ACT-DRINK-02'],
            array_column($empty['suggestions'], 'habit_code')
        );
        $this->assertStringNotContainsString('drink water', strtolower(json_encode($empty['suggestions'])));

        // Seed active watch habits: ACT-FOOD-05, ACT-TOB-01, ACT-ALC-01, ACT-SLEEP-01
        foreach (['2027-02-12', '2027-02-13', '2027-02-14'] as $d) {
            $this->saveAnswer($this->user, 'ACT-FOOD-05', $d, 3);
            $this->saveAnswer($this->user, 'ACT-SLEEP-01', $d, null, '5');
        }
        $this->saveAnswer($this->user, 'ACT-TOB-01', '2027-02-14', 1, '3');
        $this->saveAnswer($this->user, 'ACT-ALC-01', '2027-02-14', null, '2');

        $withWatch = $this->getJson('/api/small-step/today?today='.self::TODAY)->assertOk()->json();
        $this->assertCount(4, $withWatch['suggestions']);
        $this->assertEqualsCanonicalizing(
            ['ACT-FOOD-05', 'ACT-TOB-01', 'ACT-ALC-02', 'ACT-SLEEP-01'],
            array_column($withWatch['suggestions'], 'habit_code')
        );
    }

    public function test_small_step_put_archives_previous_and_check_computes_7d_streak_and_trims_14d(): void
    {
        $other = User::factory()->create(['gender' => 'male']);
        SmallStep::create([
            'user_id' => $other->id,
            'habit_code' => 'ACT-MOVE-01',
            'title_en' => 'Other user step',
            'title_mm' => 'Other user step',
            'status' => SmallStep::STATUS_ACTIVE,
            'started_on' => '2027-02-01',
        ]);

        Sanctum::actingAs($this->user);

        // Create first step (title_mm omitted -> falls back to title_en)
        $first = $this->putJson('/api/small-step', [
            'habit_code' => 'ACT-FOOD-05',
            'title_en' => 'Skip extra salt at dinner',
            'today' => '2027-02-01',
        ])->assertOk()->json('active');

        $this->assertSame('Skip extra salt at dinner', $first['title_mm']);
        $this->assertFalse($first['checked_today']);
        $this->assertTrue($first['needs_check']); // same-day check-off available right from Day 1
        $this->assertFalse($first['sensitive']);

        // Replace with a second step -> first is archived, other user untouched
        $second = $this->putJson('/api/small-step', [
            'habit_code' => 'ACT-MOVE-01',
            'title_en' => 'Walk 15 minutes',
            'title_mm' => '၁၅ မိနစ် လမ်းလျှောက်ပါ',
            'today' => '2027-02-01',
        ])->assertOk()->json('active');

        $this->assertSame(SmallStep::STATUS_ARCHIVED, SmallStep::find($first['id'])->status);
        $this->assertSame(SmallStep::STATUS_ACTIVE, SmallStep::where('user_id', $other->id)->value('status'));

        // Check in across >14 days: 2027-01-25 (old, trimmed), 2027-02-08 (outside 7d), 2027-02-10, 2027-02-12, 2027-02-14 (not_today), 2027-02-15 (done)
        $this->postJson('/api/small-step/check', ['status' => 'done', 'date' => '2027-01-25'])->assertOk();
        $this->postJson('/api/small-step/check', ['status' => 'done', 'date' => '2027-02-08'])->assertOk();
        $this->postJson('/api/small-step/check', ['status' => 'done', 'date' => '2027-02-10'])->assertOk();
        $this->postJson('/api/small-step/check', ['status' => 'done', 'date' => '2027-02-12'])->assertOk();
        $this->postJson('/api/small-step/check', ['status' => 'not_today', 'date' => '2027-02-14'])->assertOk();

        $todayBefore = $this->getJson('/api/small-step/today?today='.self::TODAY)->assertOk()->json('active');
        $this->assertFalse($todayBefore['checked_today']);
        $this->assertTrue($todayBefore['needs_check']);
        $this->assertSame(2, $todayBefore['streak_7d']); // 02-10 and 02-12

        $checked = $this->postJson('/api/small-step/check', ['status' => 'done', 'date' => self::TODAY])->assertOk()->json('active');
        $this->assertTrue($checked['checked_today']);
        $this->assertFalse($checked['needs_check']);
        $this->assertSame('done', $checked['last_outcome']);
        $this->assertSame(self::TODAY, $checked['last_checked_on']);
        $this->assertSame(3, $checked['streak_7d']); // 02-10, 02-12, 02-15

        $stored = SmallStep::find($second['id']);
        $this->assertArrayNotHasKey('2027-01-25', $stored->recent_outcomes);
        $this->assertArrayHasKey('2027-02-08', $stored->recent_outcomes);

        // Undo today's check-off restores needs_check and recomputes streak_7d.
        $undone = $this->postJson('/api/small-step/check', ['status' => 'clear', 'date' => self::TODAY])->assertOk()->json('active');
        $this->assertFalse($undone['checked_today']);
        $this->assertTrue($undone['needs_check']);
        $this->assertNull($undone['today_status']);
        $this->assertSame('not_today', $undone['last_outcome']);
        $this->assertSame('2027-02-14', $undone['last_checked_on']);
        $this->assertSame(2, $undone['streak_7d']);

        // Sensitive habits and custom sensitive steps carry sensitive=true for Privacy Shield.
        $sensitive = $this->putJson('/api/small-step', [
            'title_en' => 'No beer tonight',
            'today' => self::TODAY,
        ])->assertOk()->json('active');
        $this->assertTrue($sensitive['sensitive']);
    }

    public function test_seven_day_improving_momentum_and_build_up_index_include_open_signs_and_measurements(): void
    {
        $today = CarbonImmutable::now()->toDateString();
        $d = fn (int $ago) => CarbonImmutable::parse($today)->subDays($ago)->toDateString();

        // ACT-FOOD-05 added salt 10, 11, 12 days ago; avoided salt 1, 2 days ago -> improving = true!
        foreach ([10, 11, 12] as $ago) {
            $this->saveAnswer($this->user, 'ACT-FOOD-05', $d($ago), 4);
        }
        foreach ([1, 2] as $ago) {
            $this->saveAnswer($this->user, 'ACT-FOOD-05', $d($ago), 1);
        }

        // ACT-SLEEP-01 under 7h both earlier and 1 day ago -> improving = false
        foreach ([10, 11, 1] as $ago) {
            $this->saveAnswer($this->user, 'ACT-SLEEP-01', $d($ago), null, '5');
        }

        // Measurements in 30d window
        $this->saveAnswer($this->user, 'TREND-BP-01B', $d(2), 1, '136');
        $this->saveAnswer($this->user, 'TREND-BP-01B', $d(2), 2, '86');
        $this->saveAnswer($this->user, 'TREND-SUGAR-01R', $d(2), null, '145');
        $this->saveAnswer($this->user, 'TREND-WEIGHT-01', $d(2), null, '61.5');

        // One active unsnoozed sign + one snoozed sign
        OpenSign::create([
            'user_id' => $this->user->id,
            'sign_code' => 'TREND-BP-01B#905',
            'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => $d(3),
        ]);
        OpenSign::create([
            'user_id' => $this->user->id,
            'sign_code' => 'TREND-SUGAR-01R#906',
            'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => $d(4),
            'snoozed_until' => CarbonImmutable::parse($today)->addDays(20)->toDateString(),
        ]);

        Sanctum::actingAs($this->user);

        // Organ detail exposes recent_7_days, recent_7_answered, improving
        $heartId = Organ::where('name', 'Heart')->value('id');
        $detail = $this->getJson("/api/organs/{$heartId}/build-up?today={$today}")->assertOk()->json();
        $watchByCode = collect($detail['watch'])->keyBy('code');

        $this->assertTrue($watchByCode['ACT-FOOD-05']['improving']);
        $this->assertSame(0, $watchByCode['ACT-FOOD-05']['recent_7_days']);
        $this->assertSame(2, $watchByCode['ACT-FOOD-05']['recent_7_answered']);

        $this->assertFalse($watchByCode['ACT-SLEEP-01']['improving']);
        $this->assertSame(1, $watchByCode['ACT-SLEEP-01']['recent_7_days']);
        $this->assertSame(1, $watchByCode['ACT-SLEEP-01']['recent_7_answered']);

        // GET /api/organs/build-up includes unsnoozed open_signs and 30d bp/sugar/weight
        $index = $this->getJson("/api/organs/build-up?today={$today}")->assertOk()->json();
        $this->assertCount(1, $index['open_signs']);
        $this->assertSame('TREND-BP-01B#905', $index['open_signs'][0]['sign_code']);
        $this->assertTrue($index['open_signs'][0]['snoozeable']);
        $this->assertCount(1, $index['measurements']['bp']);
        $this->assertCount(1, $index['measurements']['sugar']);
        $this->assertCount(1, $index['measurements']['weight']);
    }

    public function test_clinic_summary_v2_fields_and_medication_adherence(): void
    {
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => [
                'medicines' => [
                    'blood_pressure' => ['status' => 'yes', 'detail' => 'Amlodipine 5mg'],
                    'vitamins' => ['status' => 'yes'],
                    'insulin' => ['status' => 'not_sure'],
                ],
            ],
            'section_dates' => ['medicines' => '2027-02-10'],
        ]);

        // ACT-MED-01: 2x option 1 (took as told), 1x option 2 (missed 1-2d), 1x option 5 (ignored)
        $this->saveAnswer($this->user, 'ACT-MED-01', '2027-02-01', 1);
        $this->saveAnswer($this->user, 'ACT-MED-01', '2027-02-08', 2);
        $this->saveAnswer($this->user, 'ACT-MED-01', '2027-02-14', 1);
        $this->saveAnswer($this->user, 'ACT-MED-01', '2027-02-15', 5);

        // Habit with improving momentum in clinic summary
        foreach (['2027-02-01', '2027-02-02', '2027-02-03'] as $d) {
            $this->saveAnswer($this->user, 'ACT-FOOD-05', $d, 4);
        }
        $this->saveAnswer($this->user, 'ACT-FOOD-05', '2027-02-14', 1);

        Sanctum::actingAs($this->user);
        $summary = $this->getJson('/api/clinic-summary?today='.self::TODAY.'&days=30')->assertOk()->json();

        $this->assertSame(['medicines' => '2027-02-10'], $summary['profile']['section_dates']);
        $this->assertSame(['blood pressure', 'vitamins or supplements'], $summary['profile']['medicines']);
        $this->assertSame([
            ['key' => 'blood_pressure', 'detail' => 'Amlodipine 5mg'],
            ['key' => 'vitamins', 'detail' => null],
        ], $summary['profile']['medicine_details']);

        $this->assertSame(['taken_days' => 2, 'answered_days' => 3], $summary['medication_adherence']);
        $this->assertSame(0, $summary['snoozed_count']);

        $saltWatch = collect($summary['habits']['watch'])->firstWhere('code', 'ACT-FOOD-05');
        $this->assertTrue($saltWatch['improving']);
        $this->assertSame(0, $saltWatch['recent_7_days']);
        $this->assertSame(1, $saltWatch['recent_7_answered']);
    }

    public function test_open_sign_snooze_allowlist_scoping_and_hiding(): void
    {
        $today = CarbonImmutable::now()->toDateString();
        $other = User::factory()->create(['gender' => 'male']);
        $othersSign = OpenSign::create([
            'user_id' => $other->id,
            'sign_code' => 'TREND-BP-01B#904',
            'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => $today,
        ]);
        $resolvedSign = OpenSign::create([
            'user_id' => $this->user->id,
            'sign_code' => 'TREND-BP-01B#904',
            'status' => OpenSign::STATUS_CLINIC_SEEN,
            'opened_on' => CarbonImmutable::parse($today)->subDays(5)->toDateString(),
            'resolved_on' => CarbonImmutable::parse($today)->subDays(2)->toDateString(),
        ]);

        // Non-snoozeable red flags / emergency / pregnancy sugar / paracetamol
        $nonSnoozeable = collect([
            'SIGN-SCREEN-01#4',
            'SIGN-FEVER-01',
            'SYMPTOM#73#219',
            'TREND-BP-01B#901',
            'TREND-SUGAR-01R#902',
            'TREND-SUGAR-01R#903',
            'TREND-SUGAR-01R#904',
            'TREND-SUGAR-01R#907',
            'ACT-PAIN-02#902',
        ])->map(fn ($code) => OpenSign::create([
            'user_id' => $this->user->id,
            'sign_code' => $code,
            'status' => $code === 'SIGN-FEVER-01' ? OpenSign::STATUS_FEVER_WATCH : OpenSign::STATUS_ACTIVE,
            'opened_on' => $today,
        ]));

        $chronicBp = OpenSign::create([
            'user_id' => $this->user->id,
            'sign_code' => 'TREND-BP-01B#904',
            'status' => OpenSign::STATUS_ACTIVE,
            'opened_on' => CarbonImmutable::parse($today)->subDays(3)->toDateString(),
            'last_asked_on' => CarbonImmutable::parse($today)->subDay()->toDateString(),
        ]);

        $this->postJson("/api/open-signs/{$chronicBp->id}/snooze")->assertUnauthorized();

        Sanctum::actingAs($this->user);

        // User scoping & resolved -> 404
        $this->postJson("/api/open-signs/{$othersSign->id}/snooze", ['today' => $today])->assertNotFound();
        $this->postJson("/api/open-signs/{$resolvedSign->id}/snooze", ['today' => $today])->assertNotFound();

        // Red flags / emergency / pregnancy sugar #904,#907 -> 422
        foreach ($nonSnoozeable as $sign) {
            $this->postJson("/api/open-signs/{$sign->id}/snooze", ['today' => $today])
                ->assertStatus(422);
        }

        // Far-future client date ('2099-01-01') is clamped back to server today + 30 days
        $expectedUntil = CarbonImmutable::parse($today)->addDays(30)->toDateString();
        $this->postJson("/api/open-signs/{$chronicBp->id}/snooze", ['today' => '2099-01-01'])
            ->assertOk()
            ->assertExactJson([
                'id' => $chronicBp->id,
                'snoozed_until' => $expectedUntil,
            ]);

        // Hidden from dueFor(), CheckInController/today, BuildUp, and ClinicSummary (with snoozed_count = 1)
        $due = app(OpenSignService::class)->dueFor($this->user, CarbonImmutable::parse($today));
        $this->assertNotContains($chronicBp->id, $due['signs']->pluck('id')->all());

        $summary = $this->getJson('/api/clinic-summary?today='.$today)->assertOk()->json();
        $this->assertSame(1, $summary['snoozed_count']);
        $this->assertNotContains($chronicBp->id, array_column($summary['open_signs'], 'id'));
        $sweep = collect($summary['open_signs'])->firstWhere('sign_code', 'SIGN-SCREEN-01#4');
        $this->assertFalse($sweep['snoozeable']);

        // Verified numeric sign labels match NumericWarningService clinically
        $service = app(OpenSignService::class);
        $this->assertSame('Low BMI (16.0–16.9)', $service->signText(new OpenSign(['sign_code' => 'TREND-WEIGHT-01#903']))['en']);
        $this->assertSame('High BMI (23.0 or higher) with high waist or metabolic condition', $service->signText(new OpenSign(['sign_code' => 'TREND-WEIGHT-01#904']))['en']);
        $this->assertSame('Blood sugar above usual target', $service->signText(new OpenSign(['sign_code' => 'TREND-SUGAR-01R#906']))['en']);
        $this->assertSame('Blood pressure has stayed elevated across check-in days', $service->signText($chronicBp)['en']);

        // Re-evaluating TREND-BP-01B#904 keeps the snoozed row rather than opening a duplicate
        $service->openFromWarnings($this->user, [[
            'code' => 'TREND-BP-01B',
            'option_no' => 904,
            'level' => 'see_soon',
        ]], $today);
        $this->assertSame(1, OpenSign::open()->where('user_id', $this->user->id)->where('sign_code', 'TREND-BP-01B#904')->count());
        $this->assertSame(0, OpenSign::open()->where('user_id', $this->user->id)->where('sign_code', 'TREND-BP-01B#904')->whereNull('snoozed_until')->count());

        // New chronic see_soon warning (#905 sugar) opens cleanly
        $service->openFromWarnings($this->user, [[
            'code' => 'TREND-SUGAR-01R',
            'option_no' => 905,
            'level' => 'see_soon',
        ]], $today);
        $this->assertSame(1, OpenSign::open()->where('user_id', $this->user->id)->where('sign_code', 'TREND-SUGAR-01R#905')->count());

        // "still_there" on SYMPTOM# and numeric signs emits follow-up warnings cleanly
        $chronicBp->update(['snoozed_until' => null]);
        $symSign = $nonSnoozeable->firstWhere('sign_code', 'SYMPTOM#73#219');
        $bpCrisisSign = $nonSnoozeable->firstWhere('sign_code', 'TREND-BP-01B#901');
        $followWarnings = $service->applyFollowUps($this->user, [
            ['id' => $symSign->id, 'answer' => 'still_there'],
            ['id' => $bpCrisisSign->id, 'answer' => 'still_there'],
            ['id' => $chronicBp->id, 'answer' => 'still_there'],
        ], $today);
        $this->assertCount(3, $followWarnings);
        $this->assertSame('emergency_now', collect($followWarnings)->firstWhere('code', 'SYMPTOM')['level']);
        $this->assertSame('urgent_today', collect($followWarnings)->firstWhere('option_no', 901)['level']);
        $this->assertSame('see_soon', collect($followWarnings)->firstWhere('option_no', 904)['level']);
    }

    public function test_paracetamol_under_50kg_alone_emits_watch_only(): void
    {
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => ['body' => ['weight_kg' => 46]],
        ]);
        $painQ = $this->q('ACT-PAIN-02');
        $warnings = app(NumericWarningService::class)->evaluate($this->user, [[
            'user_id' => $this->user->id,
            'question_id' => $painQ->id,
            'option_id' => $this->optId($painQ, 2),
            'answer_value' => null,
            'answer_status' => 'answered',
            'answered_date' => self::TODAY.' 10:00:00',
        ]], self::TODAY);

        $this->assertCount(1, $warnings);
        $this->assertSame('ACT-PAIN-02', $warnings[0]['code']);
        $this->assertSame(902, $warnings[0]['option_no']);
        $this->assertSame('watch', $warnings[0]['level']);
    }
}
