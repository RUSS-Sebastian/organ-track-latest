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
}
