<?php

namespace Tests\Feature;

use App\Models\HealthProfile;
use App\Models\Question;
use App\Models\User;
use App\Models\UserAnswer;
use App\Services\NumericWarningService;
use Carbon\CarbonImmutable;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class NumericWarningServiceTest extends TestCase
{
    use RefreshDatabase;

    private const TODAY = '2027-02-15';

    private User $user;

    private NumericWarningService $evaluator;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        $this->user = User::factory()->create(['gender' => 'female']);
        $this->evaluator = app(NumericWarningService::class);
    }

    private function q(string $code): Question
    {
        return Question::with('options')->where('code', $code)->firstOrFail();
    }

    private function row(string $code, ?int $optNo = null, ?string $value = null): array
    {
        $question = $this->q($code);
        $optId = $optNo === null ? null : $question->options->firstWhere('option_no', $optNo)?->id;

        return [
            'user_id' => $this->user->id,
            'question_id' => $question->id,
            'option_id' => $optId,
            'answer_value' => $value,
            'answer_status' => 'answered',
            'answered_date' => self::TODAY.' 10:00:00',
        ];
    }

    private function savePast(string $code, int $daysAgo, ?int $optNo = null, ?string $value = null): void
    {
        $row = $this->row($code, $optNo, $value);
        $row['answered_date'] = CarbonImmutable::parse(self::TODAY)->subDays($daysAgo)->toDateString().' 10:00:00';
        UserAnswer::create($row);
    }

    /** @return list<array<string, mixed>> warnings for one code */
    private function warningsFor(string $code, array $rows, ?User $user = null): array
    {
        $warnings = $this->evaluator->evaluate($user ?? $this->user, $rows, self::TODAY);

        return array_values(array_filter($warnings, fn ($w) => $w['code'] === $code));
    }

    public function test_nsaid_pregnancy_weeks_profile_and_unknown_pregnancy_rules(): void
    {
        $late = $this->warningsFor('ACT-PAIN-01', [$this->row('GATE-PREG-01', 1), $this->row('GATE-PREG-01B', null, '22'), $this->row('ACT-PAIN-01', null, '2')]);
        $this->assertSame(['see_soon'], array_column($late, 'level'));
        $this->assertStringContainsString('20 weeks', $late[0]['sign_en']);
        $this->assertStringContainsString('Paracetamol', $late[0]['sign_en']);

        $early = $this->warningsFor('ACT-PAIN-01', [$this->row('GATE-PREG-01', 1), $this->row('GATE-PREG-01B', null, '12'), $this->row('ACT-PAIN-01', null, '2')]);
        $this->assertSame(['watch'], array_column($early, 'level'));

        $weeksUnknown = $this->warningsFor('ACT-PAIN-01', [$this->row('GATE-PREG-01', 1), $this->row('ACT-PAIN-01', null, '1')]);
        $this->assertSame(['see_soon'], array_column($weeksUnknown, 'level'), 'pregnant with unknown weeks uses the from-20-weeks rule');

        $this->assertSame([], $this->warningsFor('ACT-PAIN-01', [$this->row('GATE-PREG-01', 1), $this->row('ACT-PAIN-01', null, '0')]), 'no days, no warning');
        $this->assertSame([], $this->warningsFor('ACT-PAIN-01', [$this->row('GATE-PREG-01', 2), $this->row('ACT-PAIN-01', null, '1')]), 'not pregnant, no risk');

        $unknownStatus = $this->warningsFor('ACT-PAIN-01', [$this->row('ACT-PAIN-01', null, '1')]);
        $this->assertSame(['watch'], array_column($unknownStatus, 'level'));
        $this->assertStringContainsString('If you are pregnant', $unknownStatus[0]['sign_en']);

        $notSure = $this->warningsFor('ACT-PAIN-01', [$this->row('GATE-PREG-01', 3), $this->row('ACT-PAIN-01', null, '1')]);
        $this->assertSame(['watch'], array_column($notSure, 'level'), '"Not sure" is never read as not pregnant');

        $man = User::factory()->create(['gender' => 'male']);
        HealthProfile::create(['user_id' => $man->id, 'consent' => true, 'sections' => ['conditions' => ['kidney_disease' => ['status' => 'yes']]]]);
        $row = $this->row('ACT-PAIN-01', null, '3');
        $row['user_id'] = $man->id;
        $risk = $this->warningsFor('ACT-PAIN-01', [$row], $man);
        $this->assertSame(['watch'], array_column($risk, 'level'));
        $this->assertStringContainsString('doctor or pharmacist', $risk[0]['sign_en']);
        $this->assertStringNotContainsString('pregnant', strtolower($risk[0]['sign_en']));
    }

    public function test_side_sleep_tip_for_back_or_not_remembered(): void
    {
        $back = $this->warningsFor('ACT-SLEEP-04', [$this->row('ACT-SLEEP-04', 2)]);
        $this->assertSame(['watch'], array_column($back, 'level'));
        $this->assertStringContainsString('on your side', $back[0]['sign_en']);

        $this->assertSame(['watch'], array_column($this->warningsFor('ACT-SLEEP-04', [$this->row('ACT-SLEEP-04', 3)]), 'level'));
        $this->assertSame([], $this->warningsFor('ACT-SLEEP-04', [$this->row('ACT-SLEEP-04', 1)]));
    }

    public function test_paracetamol_follow_up_and_profile_cautions(): void
    {
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => ['body' => ['weight_kg' => 45], 'conditions' => ['fatty_liver' => ['status' => 'yes']]],
        ]);

        $warnings = $this->evaluator->evaluate($this->user, [
            $this->row('ACT-PAIN-02', 2),
            $this->row('ACT-PAIN-02B', 3),
        ], self::TODAY);

        $levels = collect($warnings)->pluck('level')->all();
        $text = implode(' ', array_column($warnings, 'sign_en'));
        $this->assertContains('see_soon', $levels);
        $this->assertStringContainsString('cold, flu or pain medicine', strtolower($text));
        $this->assertStringContainsString('liver', strtolower($text));

        // Weight < 50 kg alone -> watch (not see_soon)
        $under50OnlyUser = User::factory()->create(['gender' => 'female']);
        HealthProfile::create([
            'user_id' => $under50OnlyUser->id,
            'consent' => true,
            'sections' => ['body' => ['weight_kg' => 45]],
        ]);
        $under50Only = $this->evaluator->evaluate($under50OnlyUser, [
            $this->row('ACT-PAIN-02', 2),
        ], self::TODAY);
        $this->assertSame(['watch'], array_column($under50Only, 'level'));
        $this->assertSame([902], array_column($under50Only, 'option_no'));

        // Weight < 50 kg + duplicate paracetamol -> ACT-PAIN-02B#901 is see_soon, ACT-PAIN-02#902 is watch
        $under50Dup = $this->evaluator->evaluate($under50OnlyUser, [
            $this->row('ACT-PAIN-02', 2),
            $this->row('ACT-PAIN-02B', 3),
        ], self::TODAY);
        $byCode = collect($under50Dup)->keyBy('code');
        $this->assertSame('see_soon', $byCode['ACT-PAIN-02B']['level']);
        $this->assertSame('watch', $byCode['ACT-PAIN-02']['level']);

        // Weight < 50 kg + heavy alcohol -> see_soon
        $under50Alc = $this->evaluator->evaluate($under50OnlyUser, [
            $this->row('ACT-PAIN-02', 2),
            $this->row('ACT-ALC-01', null, '3'),
        ], self::TODAY);
        $this->assertSame('see_soon', collect($under50Alc)->firstWhere('code', 'ACT-PAIN-02')['level']);
    }

    public function test_weight_and_waist_bmi_thinness_loss_and_pregnancy_exemption(): void
    {
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => ['body' => ['height_cm' => 160]],
        ]);
        $this->savePast('TREND-WEIGHT-01', 40, null, '50');

        // 40 kg @ 160 cm -> BMI 15.6 (<16 urgent_today) and 20% drop (>5% within_2_weeks)
        $warnings = $this->evaluator->evaluate($this->user, [
            $this->row('TREND-WEIGHT-01', null, '40'),
        ], self::TODAY);
        $levels = array_column($warnings, 'level');
        $this->assertContains('urgent_today', $levels);
        $this->assertContains('within_2_weeks', $levels);

        // Pregnant user gets neither BMI band nor weight-loss warning
        $pregnant = User::factory()->create(['gender' => 'female']);
        HealthProfile::create([
            'user_id' => $pregnant->id,
            'consent' => true,
            'sections' => ['body' => ['height_cm' => 160], 'sex_health' => ['pregnant' => 'yes']],
        ]);
        $pregWarnings = $this->evaluator->evaluate($pregnant, [[
            'user_id' => $pregnant->id,
            'question_id' => $this->q('TREND-WEIGHT-01')->id,
            'option_id' => null,
            'answer_value' => '40',
            'answer_status' => 'answered',
            'answered_date' => self::TODAY.' 10:00:00',
        ]], self::TODAY);
        $this->assertSame([], $pregWarnings);

        // Asian overweight (BMI 25) + high waist (>80 cm = half height) -> see_soon
        $this->savePast('TREND-WEIGHT-01', 2, null, '64');
        $riskWarnings = $this->evaluator->evaluate($this->user, [
            $this->row('TREND-WEIGHT-01', null, '64'),
            $this->row('TREND-WAIST-01', null, '86'),
        ], self::TODAY);
        $this->assertContains('see_soon', array_column($riskWarnings, 'level'));
    }

    public function test_blood_pressure_crisis_pregnancy_persistent_high_and_low_rules(): void
    {
        // >= 180/120 with C12 None -> urgent_today
        $crisisNone = $this->evaluator->evaluate($this->user, [
            $this->row('TREND-BP-01A', 1),
            $this->row('TREND-BP-01B', 1, '182'),
            $this->row('TREND-BP-01B', 2, '104'),
            $this->row('TREND-BP-01C', 12),
        ], self::TODAY);
        $this->assertContains('urgent_today', array_column($crisisNone, 'level'));

        // First day high home (142/92) -> watch
        $firstHigh = $this->evaluator->evaluate($this->user, [
            $this->row('TREND-BP-01A', 1),
            $this->row('TREND-BP-01B', 1, '142'),
            $this->row('TREND-BP-01B', 2, '92'),
        ], self::TODAY);
        $this->assertContains('watch', array_column($firstHigh, 'level'));

        // Second day high -> see_soon
        $this->savePast('TREND-BP-01A', 7, 1);
        $this->savePast('TREND-BP-01B', 7, 1, '140');
        $this->savePast('TREND-BP-01B', 7, 2, '90');
        $secondHigh = $this->evaluator->evaluate($this->user, [
            $this->row('TREND-BP-01A', 1),
            $this->row('TREND-BP-01B', 1, '142'),
            $this->row('TREND-BP-01B', 2, '92'),
        ], self::TODAY);
        $this->assertContains('see_soon', array_column($secondHigh, 'level'));

        // Pregnant >= 140/90 -> urgent_today
        $this->savePast('GATE-PREG-01', 1, 1);
        $pregBp = $this->evaluator->evaluate($this->user, [
            $this->row('TREND-BP-01A', 2),
            $this->row('TREND-BP-01B', 1, '145'),
            $this->row('TREND-BP-01B', 2, '95'),
        ], self::TODAY);
        $this->assertContains('urgent_today', array_column($pregBp, 'level'));
        $this->assertStringNotContainsString('drink water', strtolower(json_encode($pregBp)));
    }

    public function test_blood_sugar_hypo_high_and_hba1c_rules(): void
    {
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => ['conditions' => ['anaemia' => ['status' => 'yes']]],
        ]);

        // Severe low < 54 -> urgent_today
        $severeLow = $this->evaluator->evaluate($this->user, [
            $this->row('TREND-SUGAR-01A', 1),
            $this->row('TREND-SUGAR-01B', 1),
            $this->row('TREND-SUGAR-01R', null, '48'),
        ], self::TODAY);
        $this->assertContains('urgent_today', array_column($severeLow, 'level'));

        // Second consecutive high fasting sugar + HbA1c > 7.0% -> see_soon with anaemia caveat
        $this->savePast('TREND-SUGAR-01B', 7, 1);
        $this->savePast('TREND-SUGAR-01R', 7, null, '165');
        $highAndA1c = $this->evaluator->evaluate($this->user, [
            $this->row('TREND-SUGAR-01A', 1),
            $this->row('TREND-SUGAR-01B', 1),
            $this->row('TREND-SUGAR-01R', null, '170'),
            $this->row('TREND-SUGAR-01C', 6),
            $this->row('TREND-SUGAR-02', 1),
            $this->row('TREND-SUGAR-02B', null, '8.2'),
        ], self::TODAY);
        $this->assertContains('see_soon', array_column($highAndA1c, 'level'));
        $this->assertStringContainsString('anaemia', strtolower(implode(' ', array_column($highAndA1c, 'sign_en'))));
    }

    public function test_submit_daily_merges_numeric_warnings_into_response(): void
    {
        Queue::fake();
        Sanctum::actingAs($this->user);

        $bpA = $this->q('TREND-BP-01A');
        $bpB = $this->q('TREND-BP-01B');
        $bpC = $this->q('TREND-BP-01C');
        $bpD = $this->q('TREND-BP-01D');

        $response = $this->postJson('/api/submit-daily', [
            'timezone' => 'UTC',
            'answers' => [
                ['question_id' => $bpA->id, 'option_ids' => [$bpA->options->firstWhere('option_no', 1)->id]],
                [
                    'question_id' => $bpB->id,
                    'rows' => [
                        ['option_id' => $bpB->options->firstWhere('option_no', 1)->id, 'value' => '185'],
                        ['option_id' => $bpB->options->firstWhere('option_no', 2)->id, 'value' => '110'],
                    ],
                ],
                ['question_id' => $bpC->id, 'option_ids' => [$bpC->options->firstWhere('option_no', 2)->id]], // chest pain
                ['question_id' => $bpD->id, 'option_ids' => [$bpD->options->firstWhere('option_no', 2)->id]], // dizzy standing
            ],
        ])->assertOk();

        $this->assertSame('emergency_now', $response->json('warnings.0.level'));
        $dizzy = collect($response->json('warnings'))->firstWhere('code', 'TREND-BP-01D');
        $this->assertStringContainsString('dizzy', strtolower($dizzy['sign_en']));
    }

    public function test_mood_phq2_and_gad2_scoring_thresholds_and_profile_wording(): void
    {
        // Score 2/6 (1 + 1) -> no warning
        $low = $this->evaluator->evaluate($this->user, [
            $this->row('MOOD-PHQ-01', 2, '1'),
            $this->row('MOOD-PHQ-01', 2, '2'),
        ], self::TODAY);
        $this->assertSame([], $low);

        // PHQ-2 3/6 (1 + 2) and GAD-2 4/6 (2 + 2) -> both see_soon, calm non-diagnostic copy
        $elevated = $this->evaluator->evaluate($this->user, [
            $this->row('MOOD-PHQ-01', 2, '1'),
            $this->row('MOOD-PHQ-01', 3, '2'),
            $this->row('MOOD-GAD-01', 3, '1'),
            $this->row('MOOD-GAD-01', 3, '2'),
        ], self::TODAY);
        $this->assertCount(2, $elevated);
        $this->assertSame(['see_soon', 'see_soon'], array_column($elevated, 'level'));
        $joined = strtolower(implode(' ', array_column($elevated, 'sign_en')));
        $this->assertStringNotContainsString('you have depression', $joined);
        $this->assertStringNotContainsString('you have an anxiety disorder', $joined);
        $this->assertStringContainsString('it may help to talk', $joined);

        // Existing depression/anxiety in profile uses "tell the doctor or health worker who looks after you"
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => ['conditions' => ['depression' => ['status' => 'yes'], 'anxiety' => ['status' => 'yes']]],
        ]);
        $known = $this->evaluator->evaluate($this->user, [
            $this->row('MOOD-PHQ-01', 4, '1'),
            $this->row('MOOD-PHQ-01', 1, '2'),
        ], self::TODAY);
        $this->assertStringContainsString('who looks after you', strtolower($known[0]['sign_en']));
    }

    public function test_todays_not_sure_pregnancy_is_not_overridden_by_older_profile_no(): void
    {
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => ['sex_health' => ['pregnant' => 'no']],
            'section_dates' => ['sex_health' => '2026-08-01'],
        ]);

        // Option 3 ("Not sure") on GATE-PREG-01 today must keep the NSAID pregnancy caution visible.
        $notSureWarnings = $this->warningsFor('ACT-PAIN-01', [
            $this->row('GATE-PREG-01', 3),
            $this->row('ACT-PAIN-01', null, '2'),
        ]);
        $this->assertSame('watch', $notSureWarnings[0]['level'] ?? null);
        $this->assertSame(904, $notSureWarnings[0]['option_no'] ?? null);
        $this->assertStringContainsString('talk to a health worker before taking these painkillers', strtolower($notSureWarnings[0]['sign_en']));

        // answer_status = "unknown" on GATE-PREG-01 today must also keep the NSAID pregnancy caution visible.
        $pregQ = $this->q('GATE-PREG-01');
        $unknownRow = [
            'user_id' => $this->user->id,
            'question_id' => $pregQ->id,
            'option_id' => null,
            'answer_value' => null,
            'answer_status' => 'unknown',
            'answered_date' => self::TODAY.' 10:00:00',
        ];
        $unknownWarnings = $this->warningsFor('ACT-PAIN-01', [
            $unknownRow,
            $this->row('ACT-PAIN-01', null, '2'),
        ]);
        $this->assertSame('watch', $unknownWarnings[0]['level'] ?? null);
        $this->assertSame(904, $unknownWarnings[0]['option_no'] ?? null);
        $this->assertStringContainsString('talk to a health worker before taking these painkillers', strtolower($unknownWarnings[0]['sign_en']));
    }

    public function test_paracetamol_caution_reads_prior_check_in_weight_and_heavy_drinking_without_profile(): void
    {
        // Weight < 50 kg logged on an earlier check-in (no HealthProfile) triggers paracetamol dosing caution.
        $this->savePast('TREND-WEIGHT-01', 5, null, '46.5');
        $weightWarnings = $this->warningsFor('ACT-PAIN-02', [
            $this->row('ACT-PAIN-02', 2),
        ]);
        $this->assertNotEmpty($weightWarnings);
        $this->assertSame('watch', $weightWarnings[0]['level']);
        $this->assertStringContainsString('weight under 50 kg', strtolower($weightWarnings[0]['sign_en']));

        // Heavy drinking (ACT-ALC-01 >= 3) logged within the past 30 days triggers see_soon paracetamol caution.
        $alcUser = User::factory()->create(['gender' => 'male']);
        $alcQ = $this->q('ACT-ALC-01');
        UserAnswer::create([
            'user_id' => $alcUser->id,
            'question_id' => $alcQ->id,
            'option_id' => null,
            'answer_value' => '4',
            'answer_status' => 'answered',
            'answered_date' => CarbonImmutable::parse(self::TODAY)->subDays(3)->toDateString().' 10:00:00',
        ]);
        $alcWarnings = $this->warningsFor('ACT-PAIN-02', [
            $this->row('ACT-PAIN-02', 2),
        ], $alcUser);
        $this->assertSame('see_soon', $alcWarnings[0]['level'] ?? null);
        $this->assertStringContainsString('alcohol intake', strtolower($alcWarnings[0]['sign_en']));
    }

    public function test_age_based_warning_upgrades_for_womens_and_genital_signs_across_submit_warnings_and_clinic_summary(): void
    {
        Queue::fake();

        // Female aged 40: SIGN-WOMEN-02B#2 stays watch; SIGN-GENITAL-01#4 stays see_soon.
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => ['body' => ['birth_year' => 1987]],
        ]);
        $youngerRes = $this->actingAs($this->user)->postJson('/api/check-in/warnings', [
            'answers' => [
                ['question_id' => $this->q('SIGN-WOMEN-02B')->id, 'option_ids' => [$this->optId('SIGN-WOMEN-02B', 2)]],
                ['question_id' => $this->q('SIGN-GENITAL-01')->id, 'option_ids' => [$this->optId('SIGN-GENITAL-01', 4)]],
            ],
        ])->assertOk()->json('warnings');
        $this->assertSame('watch', collect($youngerRes)->firstWhere('code', 'SIGN-WOMEN-02B')['level'] ?? null);
        $this->assertSame('see_soon', collect($youngerRes)->firstWhere('code', 'SIGN-GENITAL-01')['level'] ?? null);

        // Female aged 56: SIGN-WOMEN-02B#2 upgrades to see_soon; SIGN-GENITAL-01#4 upgrades to within_2_weeks.
        $olderUser = User::factory()->create(['gender' => 'female', 'email_verified_at' => now()]);
        HealthProfile::create([
            'user_id' => $olderUser->id,
            'consent' => true,
            'sections' => ['body' => ['birth_year' => 1970]],
        ]);
        Sanctum::actingAs($olderUser);

        $previewWarnings = $this->postJson('/api/check-in/warnings', [
            'answers' => [
                ['question_id' => $this->q('SIGN-WOMEN-02B')->id, 'option_ids' => [$this->optId('SIGN-WOMEN-02B', 2)]],
                ['question_id' => $this->q('SIGN-GENITAL-01')->id, 'option_ids' => [$this->optId('SIGN-GENITAL-01', 4)]],
            ],
        ])->assertOk()->json('warnings');
        $this->assertCount(2, $previewWarnings);
        $this->assertSame('see_soon', collect($previewWarnings)->firstWhere('code', 'SIGN-WOMEN-02B')['level'] ?? null);
        $this->assertSame('within_2_weeks', collect($previewWarnings)->firstWhere('code', 'SIGN-GENITAL-01')['level'] ?? null);

        $realToday = CarbonImmutable::now('UTC')->toDateString();
        $submitRes = $this->postJson('/api/submit-daily', [
            'today' => $realToday,
            'timezone' => 'UTC',
            'answers' => [
                ['question_id' => $this->q('SIGN-WOMEN-02B')->id, 'option_ids' => [$this->optId('SIGN-WOMEN-02B', 2)]],
                ['question_id' => $this->q('SIGN-GENITAL-01')->id, 'option_ids' => [$this->optId('SIGN-GENITAL-01', 4)]],
            ],
        ])->assertOk()->json('warnings');
        $this->assertCount(2, $submitRes);
        $this->assertSame('see_soon', collect($submitRes)->firstWhere('code', 'SIGN-WOMEN-02B')['level'] ?? null);
        $this->assertSame('within_2_weeks', collect($submitRes)->firstWhere('code', 'SIGN-GENITAL-01')['level'] ?? null);

        $summary = $this->getJson('/api/clinic-summary?today='.$realToday)->assertOk()->json('recent_warnings');
        $this->assertSame('see_soon', collect($summary)->firstWhere('code', 'SIGN-WOMEN-02B')['level'] ?? null);
        $this->assertSame('within_2_weeks', collect($summary)->firstWhere('code', 'SIGN-GENITAL-01')['level'] ?? null);
    }

    public function test_gradual_weight_loss_over_months_triggers_warning_and_stale_profile_weight_does_not(): void
    {
        // Gradual 2-3% monthly drops (70 -> 68.5 -> 67.2 -> 66 kg = 5.7% over 90 days) must trigger TREND-WEIGHT-01#901.
        $this->savePast('TREND-WEIGHT-01', 90, null, '70');
        $this->savePast('TREND-WEIGHT-01', 60, null, '68.5');
        $this->savePast('TREND-WEIGHT-01', 30, null, '67.2');

        $gradual = $this->warningsFor('TREND-WEIGHT-01', [
            $this->row('TREND-WEIGHT-01', null, '66'),
        ]);
        $lossWarn = collect($gradual)->firstWhere('option_no', 901);
        $this->assertNotNull($lossWarn);
        $this->assertSame('within_2_weeks', $lossWarn['level']);

        // A HealthProfile weight saved > 180 days ago must NOT trigger a false 6-month drop warning.
        $staleUser = User::factory()->create(['gender' => 'female']);
        $staleDate = CarbonImmutable::parse(self::TODAY)->subDays(200)->toDateString();
        HealthProfile::create([
            'user_id' => $staleUser->id,
            'consent' => true,
            'sections' => ['body' => ['weight_kg' => 80, 'date' => $staleDate]],
            'section_dates' => ['body' => $staleDate],
        ]);
        $staleWarnings = $this->warningsFor('TREND-WEIGHT-01', [[
            'user_id' => $staleUser->id,
            'question_id' => $this->q('TREND-WEIGHT-01')->id,
            'option_id' => null,
            'answer_value' => '70',
            'answer_status' => 'answered',
            'answered_date' => self::TODAY.' 10:00:00',
        ]], $staleUser);
        $this->assertNull(collect($staleWarnings)->firstWhere('option_no', 901));

        // A HealthProfile weight saved within 180 days still triggers when >5% dropped.
        $recentUser = User::factory()->create(['gender' => 'female']);
        $recentDate = CarbonImmutable::parse(self::TODAY)->subDays(30)->toDateString();
        HealthProfile::create([
            'user_id' => $recentUser->id,
            'consent' => true,
            'sections' => ['body' => ['weight_kg' => 80, 'date' => $recentDate]],
            'section_dates' => ['body' => $recentDate],
        ]);
        $recentWarnings = $this->warningsFor('TREND-WEIGHT-01', [[
            'user_id' => $recentUser->id,
            'question_id' => $this->q('TREND-WEIGHT-01')->id,
            'option_id' => null,
            'answer_value' => '70',
            'answer_status' => 'answered',
            'answered_date' => self::TODAY.' 10:00:00',
        ]], $recentUser);
        $this->assertSame('within_2_weeks', collect($recentWarnings)->firstWhere('option_no', 901)['level'] ?? null);
    }

    private function optId(string $code, int $optNo): int
    {
        return (int) $this->q($code)->options->firstWhere('option_no', $optNo)->id;
    }
}
