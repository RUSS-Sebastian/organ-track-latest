<?php

namespace Database\Seeders;

use App\Models\AiReport;
use App\Models\HealthProfile;
use App\Models\HealthReport;
use App\Models\OpenSign;
use App\Models\Question;
use App\Models\SmallStep;
use App\Models\User;
use App\Models\UserAnswer;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

/**
 * Local dev/QA seeder: creates (or resets) a single realistic long-term male user
 * with ~25 days of check-in history ending yesterday (today left unsubmitted) so
 * every OrganTRACK feature can be inspected immediately. Never modifies other users.
 *
 * Run: php artisan db:seed --class=DemoLongTermUserSeeder
 */
class DemoLongTermUserSeeder extends Seeder
{
    public const EMAIL = 'demo-longterm@example.com';

    public const PASSWORD = 'DemoPass123!';

    /** @var array<string, Question> */
    private array $questions = [];

    public function run(): void
    {
        $today = CarbonImmutable::today();
        $d = fn (int $daysAgo): string => $today->subDays($daysAgo)->toDateString();

        $this->questions = Question::with('options')
            ->whereNotNull('code')
            ->get()
            ->keyBy('code')
            ->all();

        if ($this->questions === []) {
            $this->command?->error('Check-in questions are not seeded. Run CheckInQuestionSeeder first.');

            return;
        }

        $user = DB::transaction(function () use ($today, $d) {
            $user = User::updateOrCreate(
                ['email' => self::EMAIL],
                [
                    'name' => 'U Aung Min (Demo)',
                    'password' => Hash::make(self::PASSWORD),
                    'gender' => 'male',
                    'language_preference' => 'Eng',
                    'email_verified_at' => now(),
                    'privacy_mask_default' => false,
                    'day_reset_hour' => 0,
                ]
            );

            // Reset only this demo user's health data for clean repeatability.
            UserAnswer::where('user_id', $user->id)->delete();
            HealthReport::where('user_id', $user->id)->delete();
            AiReport::where('user_id', $user->id)->delete();
            OpenSign::where('user_id', $user->id)->delete();
            SmallStep::where('user_id', $user->id)->delete();
            HealthProfile::where('user_id', $user->id)->delete();

            // 1. Complete Health Profile (with 1 removed organ: Gall Bladder)
            $profileDate = $d(10);
            HealthProfile::create([
                'user_id' => $user->id,
                'consent' => true,
                'consent_at' => $today->subDays(25),
                'sections' => [
                    'body' => [
                        'birth_year' => $today->year - 48,
                        'height_cm' => 170,
                        'weight_kg' => 76,
                    ],
                    'conditions' => [
                        'high_bp' => ['status' => 'yes'],
                        'prediabetes' => ['status' => 'yes'],
                        'gastritis_ulcer' => ['status' => 'yes'],
                    ],
                    'medicines' => [
                        'blood_pressure' => ['status' => 'yes', 'detail' => 'Amlodipine 5mg (morning)'],
                        'stomach_acid' => ['status' => 'yes', 'detail' => 'Omeprazole 20mg (before breakfast)'],
                    ],
                    'allergies' => [
                        'penicillin' => ['status' => 'yes'],
                    ],
                    'operations' => [
                        'removed' => ['gallbladder' => 'yes'],
                    ],
                ],
                'section_dates' => [
                    'body' => $profileDate,
                    'conditions' => $profileDate,
                    'medicines' => $profileDate,
                    'allergies' => $profileDate,
                    'operations' => $profileDate,
                ],
            ]);

            // 2. Gates (answered 24 days ago so eligibility & rule-outs are active)
            $this->save($user, 'GATE-TOB-01', $d(24), 3);     // currently smokes (sensitive)
            $this->save($user, 'GATE-BETEL-01', $d(24), 1);   // never chews betel (ruled out)
            $this->save($user, 'GATE-ALC-01', $d(24), 3);     // drinks alcohol (sensitive)
            $this->save($user, 'GATE-BPDEV-01', $d(24), 1);   // has home BP cuff

            // 3. 20 check-in days over the last 25 days (ending yesterday — today unsubmitted)
            $checkInDaysAgo = [25, 24, 22, 21, 20, 18, 17, 16, 15, 13, 12, 11, 10, 9, 7, 6, 5, 4, 3, 2, 1];
            foreach ($checkInDaysAgo as $ago) {
                $date = $d($ago);

                // Sleep: < 7h on most days (To watch: Heart, Blood Vessels, Brain, Pancreas)
                $sleep = ($ago % 4 === 0) ? '7.5' : '6';
                $this->save($user, 'ACT-SLEEP-01', $date, null, $sleep);

                // Sweet drinks: present earlier (-25..-9), 0 in last 7 days (-6..-1) -> To watch + Improving badge!
                if ($ago >= 9) {
                    $this->save($user, 'ACT-DRINK-02', $date, 1, '2');
                } else {
                    $this->save($user, 'ACT-DRINK-02', $date, 1, '0');
                }

                // Fruit & veg: >= 5 portions on most days (Helping habit)
                $this->save($user, 'ACT-FOOD-01', $date, 1, '3');
                $this->save($user, 'ACT-FOOD-01', $date, 2, '3');

                // Physical activity: active most days (Helping habit)
                $this->save($user, 'ACT-MOVE-01', $date, 1);

                // Tobacco: smoked earlier (-25..-10), 0 in last 7 days (-6..-1) -> Sensitive + Improving badge!
                if ($ago >= 10 && $ago % 2 === 0) {
                    $this->save($user, 'ACT-TOB-01', $date, 1, '3');
                } elseif ($ago <= 6) {
                    $this->save($user, 'ACT-TOB-01', $date, 1, '0');
                }

                // Daily reports for recent days (with bilingual reflection notes)
                if ($ago <= 5) {
                    HealthReport::create([
                        'user_id' => $user->id,
                        'report_date' => $date,
                        'status' => 'completed',
                        'note' => [
                            'en' => 'Nice job keeping sweet drinks and cigarettes at zero over the last week, and keeping up your daily walks and vegetables. Getting closer to 7 hours of sleep could support your heart and blood pressure even more. This note is a wellness reflection, not a medical diagnosis.',
                            'mm' => 'ပြီးခဲ့သော ရက်သတ္တပတ်အတွင်း အချိုရည်နှင့် ဆေးလိပ်ကို ရှောင်နိုင်ခဲ့ပြီး နေ့စဉ် လမ်းလျှောက်ခြင်းနှင့် ဟင်းသီးဟင်းရွက် စားသုံးခြင်းကို ဆက်ထိန်းနိုင်သည်မှာ အလွန်ကောင်းပါသည်။ အိပ်ချိန် ၇ နာရီနီးပါး ရအောင် ဂရုစိုက်ပါက နှလုံးနှင့် သွေးပေါင်ချိန်အတွက် ပိုအထောက်အကူ ဖြစ်စေနိုင်ပါသည်။ ဤမှတ်စုသည် ဆေးဘက်ဆိုင်ရာ ရောဂါအတည်ပြုချက် မဟုတ်ပါ။',
                        ],
                    ]);
                } else {
                    HealthReport::create([
                        'user_id' => $user->id,
                        'report_date' => $date,
                        'status' => 'completed',
                    ]);
                }
            }

            // 4. Periodic / weekly lifestyle habits (so organs have enough answers)
            foreach ([18, 11, 4] as $ago) {
                $this->save($user, 'ACT-FOOD-02', $d($ago), 1);
                $this->save($user, 'ACT-FOOD-03', $d($ago), 2);
                $this->save($user, 'ACT-FOOD-05', $d($ago), 2);
                $this->save($user, 'ACT-FOOD-06', $d($ago), 1);
                $this->save($user, 'ACT-FOOD-07', $d($ago), 1);
                $this->save($user, 'ACT-MOVE-02', $d($ago), 1);
                $this->save($user, 'ACT-SIT-01', $d($ago), 2);
                $this->save($user, 'ACT-TOB-03', $d($ago), null, '0');
                $this->save($user, 'ACT-PAIN-01', $d($ago), 1);
                $this->save($user, 'ACT-PAIN-02', $d($ago), 1);
                $this->save($user, 'ACT-HYG-01', $d($ago), 1);
                $this->save($user, 'ACT-HYG-02', $d($ago), 1);
                $this->save($user, 'ACT-HEAT-01', $d($ago), 1);
                $this->save($user, 'ACT-MED-01', $d($ago), 1);
            }
            $this->save($user, 'ACT-TOB-02', $d(15), 2);
            // Alcohol (sensitive habit to watch)
            $this->save($user, 'ACT-ALC-01', $d(14), null, '2');
            $this->save($user, 'ACT-ALC-01', $d(3), null, '2');

            // 5. Weekly warning-signs sweep answered 3 days ago (so today's Step 1 shows the 2 buttons)
            $this->save($user, 'SIGN-SCREEN-01', $d(3), 33); // Male private sign (sensitive)

            // 6. Multi-day measurements (for Home & Clinic Summary sparklines)
            $bpSeries = [
                [22, '148', '94'],
                [16, '144', '92'],
                [11, '140', '88'],
                [6, '138', '86'],
                [2, '134', '84'],
            ];
            foreach ($bpSeries as [$ago, $sys, $dia]) {
                $this->save($user, 'TREND-BP-01B', $d($ago), 1, $sys);
                $this->save($user, 'TREND-BP-01B', $d($ago), 2, $dia);
            }

            $sugarSeries = [
                [20, '142'],
                [13, '136'],
                [7, '128'],
                [2, '122'],
            ];
            foreach ($sugarSeries as [$ago, $mgDl]) {
                $this->save($user, 'TREND-SUGAR-01B', $d($ago), 1); // Fasting
                $this->save($user, 'TREND-SUGAR-01R', $d($ago), null, $mgDl);
            }

            $weightSeries = [
                [24, '78.2'],
                [17, '77.6'],
                [9, '77.1'],
                [2, '76.4'],
            ];
            foreach ($weightSeries as [$ago, $kg]) {
                $this->save($user, 'TREND-WEIGHT-01', $d($ago), null, $kg);
            }

            $this->save($user, 'TREND-WAIST-01', $d(20), null, '94');
            $this->save($user, 'TREND-WAIST-01', $d(4), null, '92');
            $this->save($user, 'TREND-SUGAR-02B', $d(18), null, '6.8');

            // 7. Mood screening pair (5 days ago — sensitive, PHQ-2 elevated 3/6, GAD-2 2/6)
            $this->save($user, 'MOOD-PHQ-01', $d(5), 2, '1');
            $this->save($user, 'MOOD-PHQ-01', $d(5), 3, '2');
            $this->save($user, 'MOOD-GAD-01', $d(5), 2, '1');
            $this->save($user, 'MOOD-GAD-01', $d(5), 2, '2');

            // 8. Active Open Warning Signs (1 chronic snoozeable BP + 1 sensitive male sign)
            OpenSign::create([
                'user_id' => $user->id,
                'sign_code' => 'TREND-BP-01B#905',
                'status' => OpenSign::STATUS_ACTIVE,
                'opened_on' => $d(4),
                'last_asked_on' => $d(1),
            ]);
            OpenSign::create([
                'user_id' => $user->id,
                'sign_code' => 'SIGN-SCREEN-01#33',
                'status' => OpenSign::STATUS_ACTIVE,
                'opened_on' => $d(3),
                'last_asked_on' => $d(1),
            ]);

            // 9. One Small Step Today (5-day streak, ready to check off today)
            SmallStep::create([
                'user_id' => $user->id,
                'habit_code' => 'ACT-DRINK-02',
                'title_en' => 'Swap one sweet drink today for plain tea or unsweetened drink',
                'title_mm' => 'ဒီနေ့ အချိုရည်တစ်ခွက်အစား သကြားမပါတဲ့ ရေနွေးကြမ်း သောက်ကြည့်ပါ',
                'status' => SmallStep::STATUS_ACTIVE,
                'started_on' => $d(8),
                'last_checked_on' => $d(1),
                'last_outcome' => SmallStep::OUTCOME_DONE,
                'streak_7d' => 5,
                'recent_outcomes' => [
                    $d(5) => SmallStep::OUTCOME_DONE,
                    $d(4) => SmallStep::OUTCOME_DONE,
                    $d(3) => SmallStep::OUTCOME_DONE,
                    $d(2) => SmallStep::OUTCOME_DONE,
                    $d(1) => SmallStep::OUTCOME_DONE,
                ],
            ]);

            // 10. Sample Symptom Tracker report (6 days ago)
            AiReport::create([
                'user_id' => $user->id,
                'answered_date' => $today->subDays(6)->setTime(10, 30),
                'report_name' => 'Heart',
                'ai_response' => [
                    'summary' => 'You reported mild tiredness during brisk walking with no chest pain or fainting. Keep tracking your blood pressure readings and mention this at your next routine clinic visit. This is general wellness guidance, not a medical diagnosis.',
                    'recommendations' => [
                        'Bring your 30-day blood pressure log to your next doctor visit.',
                        'Rest immediately and seek urgent medical care if you ever notice chest pressure or shortness of breath.',
                    ],
                    'disclaimer' => 'Not a medical diagnosis.',
                ],
            ]);

            return $user;
        });

        $this->command?->info('Seeded long-term demo user: '.$user->email.' (password: '.self::PASSWORD.')');
    }

    private function save(User $user, string $code, string $date, ?int $optNo = null, ?string $value = null): void
    {
        $q = $this->questions[$code] ?? null;
        if (! $q) {
            return;
        }
        $optionId = null;
        if ($optNo !== null) {
            $opt = $q->options->firstWhere('option_no', $optNo);
            if (! $opt) {
                return;
            }
            $optionId = $opt->id;
        }

        UserAnswer::create([
            'user_id' => $user->id,
            'question_id' => $q->id,
            'option_id' => $optionId,
            'answer_value' => $value,
            'answer_status' => 'answered',
            'answered_date' => $date.' 09:00:00',
        ]);
    }
}
