<?php

namespace App\Services;

use App\Models\Question;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Evaluates numeric clinical thresholds and cross-answer/profile rules on submitted
 * check-in answers (spec: 2026-12-08-numeric-warning-rules-design.md).
 * Drafted Burmese phrases carry no clinical sign-off: needs native check.
 */
class NumericWarningService
{
    public function __construct(private HealthProfileService $profiles)
    {
    }

    /**
     * @param  list<array<string, mixed>>  $submittedRows  rows just parsed for submission
     * @return list<array<string, mixed>> WarningFactory-shaped warnings
     */
    public function evaluate(User $user, array $submittedRows, string $date): array
    {
        $submitted = $this->indexSubmitted($submittedRows);
        if ($submitted === []) {
            return [];
        }

        $profile = $this->safeProfile($user);
        $sections = $profile?->sections ?? [];
        $history = $this->loadHistory($user, $date);
        $pregnant = $this->isPregnant($submitted, $history, $sections, $profile?->section_dates['sex_health'] ?? null, $date);
        $age = $this->ageYears($sections, $date);
        $weeks = $pregnant ? $this->pregnancyWeeks($submitted, $history, $sections, $profile?->section_dates['sex_health'] ?? null, $date) : null;
        $pregnancyStatus = $pregnant ? 'yes' : $this->pregnancyUnknownOrNo($user, $submitted, $history, $sections, $profile?->section_dates['sex_health'] ?? null, $date);

        $warnings = [];
        $this->evaluateParacetamol($submitted, $history, $sections, $date, $warnings);
        $this->evaluateNsaid($submitted, $sections, $pregnancyStatus, $weeks, $warnings);
        $this->evaluateSideSleep($submitted, $warnings);
        $this->evaluateWeightAndWaist($submitted, $history, $sections, $pregnant, $date, $warnings, $profile?->section_dates['body'] ?? null);
        $this->evaluateBloodPressure($submitted, $history, $sections, $pregnant, $age, $date, $warnings);
        $this->evaluateBloodSugar($submitted, $history, $pregnant, $warnings);
        $this->evaluateHba1c($submitted, $sections, $pregnant, $warnings);
        $this->evaluateMood($submitted, $sections, $warnings);
        $this->evaluateAgeUpgrades($user, $submitted, $age, $warnings);

        return WarningFactory::sort($warnings);
    }

    /** @return array<string, array{options: list<int>, value: ?float, rows: array<int, float>}> */
    private function indexSubmitted(array $submittedRows): array
    {
        $qIds = array_values(array_unique(array_filter(array_column($submittedRows, 'question_id'))));
        if ($qIds === []) {
            return [];
        }
        $questions = Question::with('options')->whereIn('id', $qIds)->get()->keyBy('id');
        $indexed = [];

        foreach ($submittedRows as $row) {
            $status = $row['answer_status'] ?? 'answered';
            if ($status === 'unknown') {
                $question = $questions->get($row['question_id'] ?? 0);
                if ($question?->code) {
                    $indexed[$question->code] ??= ['options' => [], 'value' => null, 'rows' => [], 'item_options' => [], 'unknown' => false];
                    $indexed[$question->code]['unknown'] = true;
                }
                continue;
            }
            if ($status !== 'answered') {
                continue;
            }
            $question = $questions->get($row['question_id'] ?? 0);
            if (! $question?->code) {
                continue;
            }
            $code = $question->code;
            $indexed[$code] ??= ['options' => [], 'value' => null, 'rows' => [], 'item_options' => [], 'unknown' => false];
            $optNo = $row['option_id'] ? $question->options->firstWhere('id', (int) $row['option_id'])?->option_no : null;
            if ($optNo !== null) {
                $indexed[$code]['options'][] = (int) $optNo;
            }
            if ($row['answer_value'] !== null && is_numeric($row['answer_value'])) {
                $num = (float) $row['answer_value'];
                if ($optNo !== null) {
                    $indexed[$code]['rows'][(int) $optNo] = $num;
                    $indexed[$code]['item_options'][(int) $row['answer_value']] = (int) $optNo;
                } else {
                    $indexed[$code]['value'] = $num;
                }
            }
        }

        return $indexed;
    }

    /** @return array<string, array<string, array{options: list<int>, value: ?float, rows: array<int, float>}>> code => date => entry */
    private function loadHistory(User $user, string $date): array
    {
        $codes = [
            'TREND-WEIGHT-01', 'TREND-WAIST-01', 'TREND-BP-01A', 'TREND-BP-01B',
            'TREND-SUGAR-01B', 'TREND-SUGAR-01R', 'GATE-PREG-01', 'GATE-PREG-01B', 'ACT-ALC-01', 'ACT-ALC-02',
        ];
        $from = CarbonImmutable::parse($date)->subDays(180)->toDateString();

        $rows = DB::table('user_answers as ua')
            ->join('questions as q', 'q.id', '=', 'ua.question_id')
            ->leftJoin('question_options as qo', 'qo.id', '=', 'ua.option_id')
            ->where('ua.user_id', $user->id)
            ->whereNull('ua.ai_report_id')
            ->where('ua.answer_status', 'answered')
            ->whereIn('q.code', $codes)
            ->whereDate('ua.answered_date', '<', $date)
            ->whereDate('ua.answered_date', '>=', $from)
            ->orderByDesc('ua.answered_date')
            ->get(['q.code', 'ua.answered_date', 'ua.answer_value', 'qo.option_no']);

        $history = [];
        foreach ($rows as $row) {
            $day = substr($row->answered_date, 0, 10);
            $history[$row->code][$day] ??= ['options' => [], 'value' => null, 'rows' => []];
            if ($row->option_no !== null) {
                $history[$row->code][$day]['options'][] = (int) $row->option_no;
            }
            if ($row->answer_value !== null && is_numeric($row->answer_value)) {
                $num = (float) $row->answer_value;
                if ($row->option_no !== null) {
                    $history[$row->code][$day]['rows'][(int) $row->option_no] = $num;
                } else {
                    $history[$row->code][$day]['value'] = $num;
                }
            }
        }

        return $history;
    }

    private function evaluateParacetamol(array $sub, array $history, array $sections, string $date, array &$warnings): void
    {
        $pain = $sub['ACT-PAIN-02']['options'] ?? [];
        if (array_intersect([2, 3, 4], $pain) === []) {
            return;
        }

        if (in_array(3, $sub['ACT-PAIN-02B']['options'] ?? [], true)) {
            $warnings[] = WarningFactory::custom(
                'ACT-PAIN-02B', 901, 'see_soon',
                'You took another cold, flu or pain medicine with paracetamol — avoid doubling paracetamol products and ask a pharmacist if unsure of total dose.',
                'ပါရာစီတမော ပါဝင်နိုင်သော အအေးမိ၊ တုပ်ကွေး ဆေးများကို ထပ်တွဲမသောက်ပါနှင့်။ ပမာဏ မသေချာပါက ဆေးဝါးကျွမ်းကျင်သူနှင့် တိုင်ပင်ပါ။'
            );
        }

        $weight = $sub['TREND-WEIGHT-01']['value'] ?? null;
        if ($weight === null) {
            $histDate = null;
            $histWeight = null;
            foreach ($history['TREND-WEIGHT-01'] ?? [] as $day => $entry) {
                if ($entry['value'] !== null) {
                    $histDate = $day;
                    $histWeight = $entry['value'];
                    break;
                }
            }
            $profileWeight = $sections['body']['weight_kg'] ?? null;
            $bodyDate = $sections['body']['date'] ?? null;
            if ($histWeight !== null && ($profileWeight === null || ! is_string($bodyDate) || $histDate >= $bodyDate)) {
                $weight = $histWeight;
            } else {
                $weight = $profileWeight;
            }
        }
        $conditions = $sections['conditions'] ?? [];
        $liverOrKidney = ($conditions['fatty_liver']['status'] ?? null) === 'yes'
            || ($conditions['cirrhosis']['status'] ?? null) === 'yes'
            || ($conditions['hepatitis_b']['status'] ?? null) === 'yes'
            || ($conditions['hepatitis_c']['status'] ?? null) === 'yes'
            || ($conditions['kidney_disease']['status'] ?? null) === 'yes';

        $alcCutoff = CarbonImmutable::parse($date)->subDays(30)->toDateString();
        $heavyAlcHistory = false;
        foreach ($history['ACT-ALC-01'] ?? [] as $day => $entry) {
            if ($day >= $alcCutoff && ($entry['value'] ?? 0) >= 3) {
                $heavyAlcHistory = true;
                break;
            }
        }
        if (! $heavyAlcHistory) {
            foreach ($history['ACT-ALC-02'] ?? [] as $day => $entry) {
                if ($day >= $alcCutoff && array_sum($entry['rows'] ?? []) >= 5) {
                    $heavyAlcHistory = true;
                    break;
                }
            }
        }

        $alcoholStatus = $sections['lifestyle']['alcohol']['status'] ?? null;
        $heavyAlcToday = ($sub['ACT-ALC-01']['value'] ?? 0) >= 3 || array_sum($sub['ACT-ALC-02']['rows'] ?? []) >= 5;
        $recentHeavyAlc = $heavyAlcToday || $heavyAlcHistory || $alcoholStatus === 'current';

        $under50 = $weight !== null && (float) $weight < 50;
        if ($under50 || $liverOrKidney || $recentHeavyAlc) {
            $reasons = [];
            if ($under50) {
                $reasons[] = 'weight under 50 kg';
            }
            if ($liverOrKidney) {
                $reasons[] = 'a liver or kidney condition';
            }
            if ($recentHeavyAlc) {
                $reasons[] = 'regular or heavy alcohol intake';
            }
            $level = ($liverOrKidney || $recentHeavyAlc) ? 'see_soon' : 'watch';
            $warnings[] = WarningFactory::custom(
                'ACT-PAIN-02', 902, $level,
                'Paracetamol dosing needs extra care with '.implode(', ', $reasons).' — check with your doctor or pharmacist which dose is safe for you.',
                'သင့်ကိုယ်အလေးချိန် ၅၀ ကီလိုအောက် ဖြစ်ခြင်း၊ အသည်း/ကျောက်ကပ် အခြေအနေ သို့မဟုတ် အရက်သောက်သုံးမှုကြောင့် ပါရာစီတမော ပမာဏကို ဆရာဝန် သို့မဟုတ် ဆေးဝါးကျွမ်းကျင်သူနှင့် စစ်ဆေးပါ။'
            );
        }
    }

    private function evaluateWeightAndWaist(array $sub, array $history, array $sections, bool $pregnant, string $date, array &$warnings, ?string $profileBodySavedOn = null): void
    {
        if ($pregnant) {
            return;
        }

        $weight = $sub['TREND-WEIGHT-01']['value'] ?? null;
        $waist = $sub['TREND-WAIST-01']['value'] ?? null;
        $heightCm = isset($sections['body']['height_cm']) && is_numeric($sections['body']['height_cm'])
            ? (float) $sections['body']['height_cm']
            : null;

        if ($weight !== null) {
            $priorWeight = $this->priorWeightBaseline($history, $sections, $date, $profileBodySavedOn);
            if ($priorWeight !== null && $priorWeight > 0 && (($priorWeight - $weight) / $priorWeight) > 0.05) {
                $warnings[] = WarningFactory::custom(
                    'TREND-WEIGHT-01', 901, 'within_2_weeks',
                    'Weight dropped by more than 5% within 6 months — if you did not try to lose weight, see a doctor within 2 weeks.',
                    '၆ လအတွင်း ကိုယ်အလေးချိန် ၅% ထက်ပို လျော့ကျသွားပါသည် — မရည်ရွယ်ဘဲ ကျဆင်းခြင်း ဖြစ်ပါက ၂ ပတ်အတွင်း ဆရာဝန်နှင့် ပြပါ။'
                );
            }

            if ($heightCm !== null && $heightCm > 0) {
                $bmi = $weight / (($heightCm / 100) ** 2);
                if ($bmi < 16.0) {
                    $warnings[] = WarningFactory::custom(
                        'TREND-WEIGHT-01', 902, 'urgent_today',
                        sprintf('Very low BMI (%.1f — under 16.0) carries high health risk; seek medical advice today.', $bmi),
                        sprintf('BMI အလွန်နည်းနေပါသည် (%.1f — ၁၆.၀ အောက်)။ ကျန်းမာရေး အန္တရာယ် ရှိနိုင်သဖြင့် ဒီနေ့ ဆရာဝန်နှင့် ပြပါ။', $bmi)
                    );
                } elseif ($bmi < 17.0) {
                    $warnings[] = WarningFactory::custom(
                        'TREND-WEIGHT-01', 903, 'see_soon',
                        sprintf('Low BMI (%.1f — under 17.0) — book a check-up with a doctor or health worker soon.', $bmi),
                        sprintf('BMI နည်းနေပါသည် (%.1f — ၁၇.၀ အောက်)။ မကြာခင် ဆရာဝန် သို့မဟုတ် ကျန်းမာရေးဝန်ထမ်းနှင့် စစ်ဆေးပါ။', $bmi)
                    );
                } elseif ($bmi >= 23.0) {
                    $highWaistNow = $waist !== null && $waist > ($heightCm / 2);
                    $comorbid = $this->hasMetabolicComorbidity($sections);
                    if ($highWaistNow || $comorbid) {
                        $warnings[] = WarningFactory::custom(
                            'TREND-WEIGHT-01', 904, 'see_soon',
                            sprintf('BMI %.1f alongside waist size or health conditions raises heart and diabetes risk — discuss a safe plan with your doctor soon.', $bmi),
                            sprintf('BMI %.1f နှင့် ခါးအရွယ်အစား သို့မဟုတ် ကျန်းမာရေး အခြေအနေများကြောင့် နှလုံးနှင့် ဆီးချို ဖြစ်နိုင်ခြေ မြင့်နိုင်သဖြင့် မကြာခင် ဆရာဝန်နှင့် တိုင်ပင်ပါ။', $bmi)
                        );
                    }
                }
            }
        }

        if ($waist !== null) {
            $alreadyElevatedWithBmi = collect($warnings)->contains(fn ($w) => $w['code'] === 'TREND-WEIGHT-01' && $w['option_no'] === 904);
            $aboveHalfHeight = $heightCm !== null && $heightCm > 0 && $waist > ($heightCm / 2);
            if (! $alreadyElevatedWithBmi && $aboveHalfHeight) {
                $warnings[] = WarningFactory::custom(
                    'TREND-WAIST-01', 901, 'watch',
                    'Waist is more than half your height — keeping waist under half of height lowers heart and diabetes risk.',
                    'ခါးလုံးပတ်သည် အရပ်၏ တစ်ဝက်ထက် ကျော်နေပါသည် — နှလုံးနှင့် ဆီးချို ဖြစ်နိုင်ခြေ လျှော့ချရန် အရပ်၏ တစ်ဝက်အောက် ထားရှိသင့်ပါသည်။'
                );
            }
        }
    }

    private function evaluateBloodPressure(array $sub, array $history, array $sections, bool $pregnant, ?int $age, string $date, array &$warnings): void
    {
        $bp = $this->averageBpPair($sub['TREND-BP-01B']['rows'] ?? []);
        if ($bp === null) {
            $bpOptions = $sub['TREND-BP-01A']['options'] ?? [];
            $hasProfileBp = isset($sections['readings']['bp']['date'])
                && CarbonImmutable::parse($sections['readings']['bp']['date'])->diffInDays($date) <= 365;
            if (array_intersect([3, 4, 5], $bpOptions) !== [] && ! $hasProfileBp && ($age === null || $age >= 40)) {
                $warnings[] = WarningFactory::custom(
                    'TREND-BP-01A', 901, 'watch',
                    'No blood pressure reading recorded — get your blood pressure checked at a clinic or pharmacy.',
                    'သွေးပေါင်ချိန် တိုင်းတာမှု မှတ်တမ်း မရှိသေးပါ — ဆေးခန်း သို့မဟုတ် ဆေးဆိုင်တွင် သွေးပေါင်ချိန် စစ်ဆေးပါ။'
                );
            }

            return;
        }

        [$sys, $dia] = $bp;
        if ($sys >= 180 || $dia >= 120) {
            $cOptions = $sub['TREND-BP-01C']['options'] ?? [];
            $hasRedFlag = array_intersect(range(1, 11), $cOptions) !== [];
            if (! $hasRedFlag) {
                $warnings[] = WarningFactory::custom(
                    'TREND-BP-01B', 901, 'urgent_today',
                    sprintf('Blood pressure %.0f/%.0f mmHg is 180/120 or higher — rest 5 minutes and measure again; seek urgent medical help today if it stays this high.', $sys, $dia),
                    sprintf('သွေးပေါင်ချိန် %.0f/%.0f mmHg သည် ၁၈၀/၁၂၀ သို့မဟုတ် အထက် ဖြစ်နေပါသည် — ၅ မိနစ် နားပြီး ထပ်တိုင်းပါ။ ဆက်မြင့်နေပါက ဒီနေ့ ဆေးကုသမှု ခံယူပါ။', $sys, $dia)
                );
            }

            return;
        }

        if ($pregnant) {
            if ($sys >= 140 || $dia >= 90) {
                $warnings[] = WarningFactory::custom(
                    'TREND-BP-01B', 902, 'urgent_today',
                    sprintf('Blood pressure %.0f/%.0f mmHg in pregnancy (140/90 or more) needs immediate checking for pre-eclampsia — go to your clinic, hospital or midwife today.', $sys, $dia),
                    sprintf('ကိုယ်ဝန်ဆောင်စဉ် သွေးပေါင်ချိန် %.0f/%.0f mmHg (၁၄၀/၉၀ နှင့်အထက်) သည် ကိုယ်ဝန်ဆိပ်ပြင်း အန္တရာယ်အတွက် ဒီနေ့ပင် ဆေးခန်း သို့မဟုတ် သားဖွားဆရာမနှင့် စစ်ဆေးရန် လိုအပ်ပါသည်။', $sys, $dia)
                );
            } elseif (in_array(1, $sub['TREND-BP-01A']['options'] ?? [], true) && ($sys >= 135 || $dia >= 85)) {
                $warnings[] = WarningFactory::custom(
                    'TREND-BP-01B', 903, 'see_soon',
                    sprintf('Home blood pressure %.0f/%.0f mmHg in pregnancy (135/85 or more) — tell your midwife or clinic soon and measure again.', $sys, $dia),
                    sprintf('ကိုယ်ဝန်ဆောင်စဉ် အိမ်တွင် တိုင်းသော သွေးပေါင်ချိန် %.0f/%.0f mmHg (၁၃၅/၈၅ နှင့်အထက်) ကို သားဖွားဆရာမ သို့မဟုတ် ဆေးခန်းသို့ မကြာခင် ပြောပြပြီး ထပ်တိုင်းပါ။', $sys, $dia)
                );
            }

            return;
        }

        $isHome = in_array(1, $sub['TREND-BP-01A']['options'] ?? [], true);
        $knownHighBp = ($sections['conditions']['high_bp']['status'] ?? null) === 'yes';
        [$sysCut, $diaCut] = $isHome
            ? (($age !== null && $age >= 80 && $knownHighBp) ? [145, 85] : [135, 85])
            : (($age !== null && $age >= 80 && $knownHighBp) ? [150, 90] : [140, 90]);

        if ($sys >= $sysCut || $dia >= $diaCut) {
            if ($this->hadPriorHighBp($history, $age, $knownHighBp)) {
                $warnings[] = WarningFactory::custom(
                    'TREND-BP-01B', 904, 'see_soon',
                    sprintf('Blood pressure %.0f/%.0f mmHg has stayed elevated across check-in days — book a visit with your doctor soon.', $sys, $dia),
                    sprintf('သွေးပေါင်ချိန် %.0f/%.0f mmHg သည် စစ်ဆေးသည့် ရက်များအတွင်း ဆက်လက် မြင့်နေပါသည် — မကြာခင် ဆရာဝန်နှင့် ပြပါ။', $sys, $dia)
                );
            } else {
                $warnings[] = WarningFactory::custom(
                    'TREND-BP-01B', 905, 'watch',
                    sprintf('Blood pressure %.0f/%.0f mmHg is above the %.0f/%.0f guide level today — measure again on another day.', $sys, $dia, $sysCut, $diaCut),
                    sprintf('ယနေ့ သွေးပေါင်ချိန် %.0f/%.0f mmHg သည် %.0f/%.0f လမ်းညွှန်ပမာဏထက် မြင့်နေပါသည် — နောက်တစ်နေ့ ထပ်တိုင်းပါ။', $sys, $dia, $sysCut, $diaCut)
                );
            }
        }

        if ($sys < 90 || $dia < 60) {
            if (! in_array(2, $sub['TREND-BP-01D']['options'] ?? [], true)) {
                $warnings[] = WarningFactory::custom(
                    'TREND-BP-01B', 906, 'watch',
                    sprintf('Low blood pressure (%.0f/%.0f mmHg, under 90/60) — rise slowly from sitting or lying, and ask a doctor if you feel dizzy or faint.', $sys, $dia),
                    sprintf('သွေးပေါင်နည်းနေပါသည် (%.0f/%.0f mmHg — ၉၀/၆၀ အောက်) — ထိုင်ရာ လှဲရာမှ ဖြည်းညင်းစွာ ထပါ။ မူးဝေခြင်း သို့မဟုတ် မေ့လဲခြင်း ဖြစ်ပါက ဆရာဝန်နှင့် ပြပါ။', $sys, $dia)
                );
            }
        }
    }

    private function evaluateBloodSugar(array $sub, array $history, bool $pregnant, array &$warnings): void
    {
        if (array_intersect([2, 3, 4], $sub['TREND-SUGAR-01A']['options'] ?? []) !== []) {
            $warnings[] = WarningFactory::custom(
                'TREND-SUGAR-01A', 901, 'watch',
                'Ask your doctor when and how often you should check your blood sugar at home.',
                'အိမ်တွင် သွေးချို ဘယ်အချိန် ဘယ်နှကြိမ် တိုင်းသင့်သည်ကို ဆရာဝန်နှင့် မေးမြန်းပါ။'
            );
        }

        $value = $sub['TREND-SUGAR-01R']['value'] ?? null;
        if ($value === null) {
            return;
        }

        if ($value < 54) {
            $warnings[] = WarningFactory::custom(
                'TREND-SUGAR-01R', 902, 'urgent_today',
                sprintf('Severe low blood sugar (%.0f mg/dL, under 54 mg/dL) — treat with fast sugar if fully awake and see a doctor today; call 192 or your local charity ambulance, or go to the nearest hospital if drowsy, confused or unable to swallow.', $value),
                sprintf('သွေးချို အလွန်နည်းနေပါသည် (%.0f mg/dL — ၅၄ mg/dL အောက်) — သတိကောင်းပါက သကြား/အချို အမြန်စားပြီး ဒီနေ့ ဆရာဝန်နှင့် ပြပါ။ မေ့မြောခြင်း သို့မဟုတ် စိတ်ရှုပ်ထွေးပါက ၁၉၂ သို့မဟုတ် ပရဟိတ လူနာတင်ယာဉ် ခေါ်ပါ၊ သို့မဟုတ် နီးစပ်ရာ ဆေးရုံသို့ သွားပါ။', $value)
            );

            return;
        }

        if ($value < 70) {
            $warnings[] = WarningFactory::custom(
                'TREND-SUGAR-01R', 903, 'see_soon',
                sprintf('Low blood sugar (%.0f mg/dL, under 70 mg/dL) — take fast sugar if awake and recheck after 10–15 minutes; tell your doctor if lows repeat.', $value),
                sprintf('သွေးချို နည်းနေပါသည် (%.0f mg/dL — ၇၀ mg/dL အောက်) — သတိရှိပါက အချို အမြန်စားပြီး ၁၀–၁၅ မိနစ်အကြာ ထပ်တိုင်းပါ။ မကြာခဏ နည်းပါက ဆရာဝန်ကို ပြောပြပါ။', $value)
            );

            return;
        }

        $timing = $sub['TREND-SUGAR-01B']['options'][0] ?? null;

        if ($pregnant) {
            if ($value >= 250) {
                $warnings[] = WarningFactory::custom(
                    'TREND-SUGAR-01R', 907, 'urgent_today',
                    sprintf('Very high blood sugar during pregnancy (%.0f mg/dL) — contact your doctor, midwife, or hospital clinic today.', $value),
                    sprintf('ကိုယ်ဝန်ဆောင်စဉ် သွေးချို အလွန်မြင့်နေပါသည် (%.0f mg/dL) — ယနေ့ပဲ ဆရာဝန်၊ သားဖွားဆရာမ သို့မဟုတ် ဆေးရုံ/ဆေးခန်းနှင့် ပြသပါ။', $value)
                );

                return;
            }
            if ($value >= 180) {
                $warnings[] = WarningFactory::custom(
                    'TREND-SUGAR-01R', 908, 'see_soon',
                    sprintf('High blood sugar during pregnancy (%.0f mg/dL) — share this reading with your pregnancy care team soon.', $value),
                    sprintf('ကိုယ်ဝန်ဆောင်စဉ် သွေးချို မြင့်နေပါသည် (%.0f mg/dL) — ဤအဖြေကို သင့်ကိုယ်ဝန်စောင့်ရှောက်ရေး အဖွဲ့ထံ မကြာမီ ပြသပါ။', $value)
                );

                return;
            }
            $gdmTargetHigh = $timing === 1 ? $value >= 95 : ($timing === 2 ? $value >= 140 : $value >= 140);
            if ($gdmTargetHigh) {
                $warnings[] = WarningFactory::custom(
                    'TREND-SUGAR-01R', 904, 'watch',
                    sprintf('Blood sugar %.0f mg/dL recorded — follow the personal pregnancy targets set by your doctor or midwife.', $value),
                    sprintf('သွေးချို %.0f mg/dL မှတ်တမ်းတင်ပြီးပါပြီ — ကိုယ်ဝန်ဆောင်အတွက် သင့်ဆရာဝန် သို့မဟုတ် သားဖွားဆရာမ သတ်မှတ်ပေးသော ပမာဏအတိုင်း လိုက်နာပါ။', $value)
                );
            }

            return;
        }

        $aboveTarget = $this->sugarAboveTarget($value, $timing);
        if (! $aboveTarget) {
            return;
        }

        $cOptions = $sub['TREND-SUGAR-01C']['options'] ?? [];
        $hasDkaSigns = array_intersect(range(1, 5), $cOptions) !== [];
        if ($hasDkaSigns) {
            return;
        }

        if ($this->hadPriorHighSugar($history)) {
            $warnings[] = WarningFactory::custom(
                'TREND-SUGAR-01R', 905, 'see_soon',
                sprintf('Blood sugar %.0f mg/dL stayed above target across check-ins — contact your diabetes care team soon.', $value),
                sprintf('သွေးချို %.0f mg/dL သည် စစ်ဆေးမှုများအတွင်း သတ်မှတ်ပမာဏထက် ဆက်လက် မြင့်နေပါသည် — မကြာခင် သင့်ဆီးချို ကုသရေးအဖွဲ့နှင့် ဆက်သွယ်ပါ။', $value)
            );
        } else {
            $warnings[] = WarningFactory::custom(
                'TREND-SUGAR-01R', 906, 'watch',
                sprintf('Blood sugar %.0f mg/dL is above the usual target — keep monitoring and follow your doctor’s target plan.', $value),
                sprintf('သွေးချို %.0f mg/dL သည် ပုံမှန် သတ်မှတ်ပမာဏထက် များနေပါသည် — ဆက်စစ်ဆေးပြီး ဆရာဝန် ညွှန်ကြားချက်အတိုင်း ကြည့်ရှုပါ။', $value)
            );
        }
    }

    private function evaluateHba1c(array $sub, array $sections, bool $pregnant, array &$warnings): void
    {
        if (array_intersect([2, 3], $sub['TREND-SUGAR-02']['options'] ?? []) !== []) {
            $warnings[] = WarningFactory::custom(
                'TREND-SUGAR-02', 901, 'watch',
                'Ask your doctor for an HbA1c test at least twice a year.',
                'တစ်နှစ်လျှင် အနည်းဆုံး နှစ်ကြိမ် HbA1c စစ်ဆေးမှု ပြုလုပ်ရန် ဆရာဝန်နှင့် မေးမြန်းပါ။'
            );
        }

        $hba1c = $sub['TREND-SUGAR-02B']['value'] ?? null;
        if ($hba1c === null) {
            return;
        }

        $conditions = $sections['conditions'] ?? [];
        $hasCaveat = $pregnant
            || ($conditions['anaemia']['status'] ?? null) === 'yes'
            || ($conditions['thalassaemia']['status'] ?? null) === 'yes'
            || ($conditions['kidney_disease']['status'] ?? null) === 'yes'
            || ($conditions['fatty_liver']['status'] ?? null) === 'yes'
            || ($conditions['cirrhosis']['status'] ?? null) === 'yes';

        $caveatEn = $hasCaveat ? ' Note: pregnancy, anaemia, thalassaemia, kidney or liver conditions can affect HbA1c accuracy.' : '';
        $caveatMm = $hasCaveat ? ' (မှတ်ချက် — ကိုယ်ဝန်၊ သွေးအားနည်း၊ သာလာဆီးမီးယား၊ ကျောက်ကပ် သို့မဟုတ် အသည်းအခြေအနေများက HbA1c တိကျမှုကို သက်ရောက်နိုင်ပါသည်။)' : '';

        if ($hba1c > 7.0) {
            $warnings[] = WarningFactory::custom(
                'TREND-SUGAR-02B', 902, 'see_soon',
                sprintf('HbA1c result is %.1f%% (above the general 7.0%% guide) — show this result to your doctor or care team soon.%s', $hba1c, $caveatEn),
                sprintf('HbA1c အဖြေ %.1f%% သည် ယေဘုယျ ၇.၀%% လမ်းညွှန်ထက် မြင့်နေပါသည် — မကြာခင် ဆရာဝန်နှင့် ပြပါ။%s', $hba1c, $caveatMm)
            );
        } elseif ($hba1c >= 6.5) {
            $warnings[] = WarningFactory::custom(
                'TREND-SUGAR-02B', 903, 'watch',
                sprintf('HbA1c result is %.1f%% — confirm your personal target with your doctor.%s', $hba1c, $caveatEn),
                sprintf('HbA1c အဖြေ %.1f%% ဖြစ်ပါသည် — သင့်အတွက် သတ်မှတ်ထားသော ပမာဏကို ဆရာဝန်နှင့် အတည်ပြုပါ။%s', $hba1c, $caveatMm)
            );
        }
    }

    /**
     * Ibuprofen-type painkillers (bank ACT-PAIN-01): pregnancy by week, profile conditions,
     * and the "pregnancy unknown" note for women. Unknown weeks use the from-20-weeks rule [S078].
     */
    private function evaluateNsaid(array $sub, array $sections, string $pregnancyStatus, ?int $weeks, array &$warnings): void
    {
        $days = $sub['ACT-PAIN-01']['value'] ?? null;
        if ($days === null || $days <= 0) {
            return;
        }

        if ($pregnancyStatus === 'yes' && ($weeks === null || $weeks >= 20)) {
            $warnings[] = WarningFactory::custom(
                'ACT-PAIN-01', 901, 'see_soon',
                'In pregnancy from 20 weeks (or if you do not know how many weeks), avoid ibuprofen-type painkillers: they can cause rare but serious kidney problems in the unborn baby. Paracetamol is usually the best painkiller in pregnancy. Take low-dose aspirin only if a health worker told you to. Talk to your midwife, doctor or pharmacist.',
                'ကိုယ်ဝန် ၂၀ ပတ်နှင့်အထက် (သို့မဟုတ် ပတ်အရေအတွက် မသိပါက) အိုင်ဗျူပရိုဖင် အမျိုးအစား အကိုက်အခဲပျောက်ဆေးများကို ရှောင်ပါ — ဗိုက်ထဲက ကလေး၏ ကျောက်ကပ်ကို ထိခိုက်နိုင်ပါသည်။ ကိုယ်ဝန်ဆောင်ချိန်တွင် ပါရာစီတမောက များသောအားဖြင့် အသင့်တော်ဆုံး ဖြစ်ပါသည်။ ပမာဏနည်း အက်စ်ပရင်ကို ကျန်းမာရေးဝန်ထမ်းက ညွှန်ကြားမှသာ သောက်ပါ။ သားဖွားဆရာမ၊ ဆရာဝန် သို့မဟုတ် ဆေးဝါးကျွမ်းကျင်သူနှင့် တိုင်ပင်ပါ။'
            );
        } elseif ($pregnancyStatus === 'yes') {
            $warnings[] = WarningFactory::custom(
                'ACT-PAIN-01', 902, 'watch',
                'In pregnancy, avoid ibuprofen unless a doctor or pharmacist advises it. Paracetamol is usually the best painkiller in pregnancy.',
                'ကိုယ်ဝန်ဆောင်ချိန်တွင် ဆရာဝန် သို့မဟုတ် ဆေးဝါးကျွမ်းကျင်သူက မညွှန်ကြားလျှင် အိုင်ဗျူပရိုဖင်ကို ရှောင်ပါ။ ပါရာစီတမောက များသောအားဖြင့် အသင့်တော်ဆုံး ဖြစ်ပါသည်။'
            );
        } elseif ($pregnancyStatus === 'unknown') {
            $warnings[] = WarningFactory::custom(
                'ACT-PAIN-01', 904, 'watch',
                'If you are pregnant, talk to a health worker before taking these painkillers. Paracetamol is usually the best painkiller in pregnancy.',
                'ကိုယ်ဝန်ရှိနေပါက ဤအကိုက်အခဲပျောက်ဆေးများ မသောက်မီ ကျန်းမာရေးဝန်ထမ်းနှင့် တိုင်ပင်ပါ။ ကိုယ်ဝန်ဆောင်ချိန်တွင် ပါရာစီတမောက များသောအားဖြင့် အသင့်တော်ဆုံး ဖြစ်ပါသည်။'
            );
        }

        $conditions = $sections['conditions'] ?? [];
        $risky = ['gastritis_ulcer', 'heart_attack', 'heart_failure', 'irregular_heartbeat', 'high_bp', 'stroke',
            'fatty_liver', 'cirrhosis', 'hepatitis_b', 'hepatitis_c', 'kidney_disease', 'bleeding', 'asthma'];
        foreach ($risky as $key) {
            if (($conditions[$key]['status'] ?? null) === 'yes') {
                $warnings[] = WarningFactory::custom(
                    'ACT-PAIN-01', 903, 'watch',
                    'With your health condition, these painkillers may not be suitable. Ask your doctor or pharmacist whether this painkiller is right for you.',
                    'သင့်ကျန်းမာရေး အခြေအနေကြောင့် ဤအကိုက်အခဲပျောက်ဆေးများ မသင့်တော်နိုင်ပါ — သင့်အတွက် သင့်တော်မသင့်တော် ဆရာဝန် သို့မဟုတ် ဆေးဝါးကျွမ်းကျင်သူကို မေးပါ။'
                );
                break;
            }
        }
    }

    /** Late-pregnancy sleep position (bank ACT-SLEEP-04): a calm tip, not a warning sign [S007]. */
    private function evaluateSideSleep(array $sub, array &$warnings): void
    {
        $options = $sub['ACT-SLEEP-04']['options'] ?? [];
        $optionNo = in_array(2, $options, true) ? 901 : (in_array(3, $options, true) ? 902 : null);
        if ($optionNo === null) {
            return;
        }

        $warnings[] = WarningFactory::custom(
            'ACT-SLEEP-04', $optionNo, 'watch',
            'From 28 weeks of pregnancy, the safest way to fall asleep is on your side (left or right). If you wake up on your back, do not worry: just turn onto your side before sleeping again.',
            'ကိုယ်ဝန် ၂၈ ပတ်မှစ၍ ဘေးတစ်စောင်း (ဘယ် သို့မဟုတ် ညာ) အိပ်ပျော်ခြင်းက အလုံခြုံဆုံး ဖြစ်ပါသည်။ ပက်လက် နိုးလာပါက စိတ်မပူပါနှင့် — ပြန်မအိပ်မီ ဘေးတစ်စောင်း လှည့်လိုက်ပါ။'
        );
    }

    /** The current week of pregnancy from today's answer, an earlier answer, or the profile's due date. */
    private function pregnancyWeeks(array $sub, array $history, array $sections, ?string $profileSavedOn, string $today): ?int
    {
        $gate = null;
        if (isset($sub['GATE-PREG-01B']['value'])) {
            $gate = ['date' => $today, 'value' => $sub['GATE-PREG-01B']['value']];
        } elseif (! empty($history['GATE-PREG-01B'])) {
            $day = array_key_first($history['GATE-PREG-01B']);
            $gate = ['date' => $day, 'value' => $history['GATE-PREG-01B'][$day]['value']];
        }

        return PregnancyWeeks::current($gate, $sections, $profileSavedOn, $today);
    }

    /**
     * "no" or "unknown" for a user not known to be pregnant. Only women can be "unknown":
     * no gate or profile answer, a "Not sure" / "Prefer not to answer", or a profile pregnancy
     * past its due date. "Not sure" is never read as not pregnant.
     */
    private function pregnancyUnknownOrNo(User $user, array $sub, array $history, array $sections, ?string $profileSavedOn = null, ?string $today = null): string
    {
        if ($user->gender !== 'female') {
            return 'no';
        }
        $gateDate = null;
        $gate = $sub['GATE-PREG-01']['options'] ?? [];
        $gateUnknownToday = ! empty($sub['GATE-PREG-01']['unknown']);
        if ($gate !== [] || $gateUnknownToday) {
            $gateDate = $today;
        } elseif (! empty($history['GATE-PREG-01'])) {
            $gateDate = array_key_first($history['GATE-PREG-01']);
            $gate = $history['GATE-PREG-01'][$gateDate]['options'];
        }
        $profilePregnant = $sections['sex_health']['pregnant'] ?? null;
        if ($profilePregnant === 'no' && is_string($profileSavedOn) && ($gateDate === null || $profileSavedOn > $gateDate)) {
            return 'no';
        }
        if ($gateUnknownToday) {
            return 'unknown';
        }
        if ($gate !== []) {
            return in_array(2, $gate, true) ? 'no' : 'unknown';
        }

        return $profilePregnant === 'no' ? 'no' : 'unknown';
    }

    private function evaluateAgeUpgrades(User $user, array $sub, ?int $age, array &$warnings): void
    {
        if ($user->gender !== 'female' || $age === null) {
            return;
        }

        if ($age >= 50) {
            $womenOpts = $sub['SIGN-WOMEN-02B']['options'] ?? [];
            if (in_array(2, $womenOpts, true)) {
                $warnings[] = WarningFactory::custom(
                    'SIGN-WOMEN-02B', 2, 'see_soon',
                    'Bloating, feeling full quickly, or lower belly/pelvic pain (age 50 or over) — see a doctor soon and ask about checks.',
                    'အသက် ၅၀ နှင့်အထက်တွင် ဗိုက်ပွခြင်း၊ မြန်မြန်ဗိုက်ပြည့်ခြင်း သို့မဟုတ် ဗိုက်အောက်ပိုင်း/ဆီးစပ်နာခြင်း — မကြာမီ ဆရာဝန်နှင့် ပြသပြီး စစ်ဆေးမှုများအကြောင်း မေးမြန်းပါ။'
                );
            }
            if (in_array(3, $womenOpts, true)) {
                $warnings[] = WarningFactory::custom(
                    'SIGN-WOMEN-02B', 3, 'see_soon',
                    'Not sure how often bloating or lower belly/pelvic pain happened (age 50 or over) — see a doctor soon and ask about checks.',
                    'အသက် ၅၀ နှင့်အထက်တွင် ဗိုက်ပွခြင်း သို့မဟုတ် ဗိုက်အောက်ပိုင်း/ဆီးစပ်နာခြင်း ဘယ်နှကြိမ်ဖြစ်သည်ကို မသေချာပါ — မကြာမီ ဆရာဝန်နှင့် ပြသပြီး စစ်ဆေးမှုများအကြောင်း မေးမြန်းပါ။'
                );
            }
        }

        if ($age >= 55 && in_array(4, $sub['SIGN-GENITAL-01']['options'] ?? [], true)) {
            $warnings[] = WarningFactory::custom(
                'SIGN-GENITAL-01', 4, 'within_2_weeks',
                'Unusual vaginal discharge (age 55 or over) — especially if this is the first time, see a doctor within 2 weeks.',
                'အသက် ၅၅ နှင့်အထက်တွင် ပုံမှန်မဟုတ်သော မိန်းမကိုယ်အရည်ဆင်းခြင်း — အထူးသဖြင့် ပထမဆုံးအကြိမ်ဖြစ်ပါက ၂ ပတ်အတွင်း ဆရာဝန်နှင့် ပြသပါ။'
            );
        }
    }

    private function evaluateMood(array $sub, array $sections, array &$warnings): void
    {
        $screens = [
            'MOOD-PHQ-01' => ['condition' => 'depression', 'en' => 'low mood (PHQ-2)', 'mm' => 'စိတ်ဓာတ်ကျခြင်း (PHQ-2)'],
            'MOOD-GAD-01' => ['condition' => 'anxiety', 'en' => 'anxiety (GAD-2)', 'mm' => 'စိုးရိမ်ပူပန်ခြင်း (GAD-2)'],
        ];

        foreach ($screens as $code => $meta) {
            $itemOpts = $sub[$code]['item_options'] ?? [];
            if (count($itemOpts) < 2) {
                continue;
            }
            $score = array_sum(array_map(fn ($no) => max(0, ((int) $no) - 1), $itemOpts));
            if ($score < 3) {
                continue;
            }
            $known = ($sections['conditions'][$meta['condition']]['status'] ?? null) === 'yes';
            $en = $known
                ? "Over the last 2 weeks, your {$meta['en']} score was {$score}/6 — tell the doctor or health worker who looks after you how you have been feeling."
                : "Over the last 2 weeks, your {$meta['en']} score was {$score}/6 — it may help to talk about how you have been feeling with a doctor or health worker.";
            $mm = $known
                ? "လွန်ခဲ့သော ၂ ပတ်အတွင်း သင့် {$meta['mm']} ရမှတ်မှာ {$score}/6 ဖြစ်ပါသည် — သင့်ကို ကုသပေးနေသော ဆရာဝန် သို့မဟုတ် ကျန်းမာရေးဝန်ထမ်းအား သင်ခံစားနေရပုံကို ပြောပြပါ။"
                : "လွန်ခဲ့သော ၂ ပတ်အတွင်း သင့် {$meta['mm']} ရမှတ်မှာ {$score}/6 ဖြစ်ပါသည် — သင်ခံစားနေရပုံကို ဆရာဝန် သို့မဟုတ် ကျန်းမာရေးဝန်ထမ်းနှင့် ဆွေးနွေးကြည့်ပါက အထောက်အကူ ဖြစ်နိုင်ပါသည်။";

            $warnings[] = WarningFactory::custom($code, 901, 'see_soon', $en, $mm);
        }
    }

    /** @return array{0: float, 1: float}|null */
    private function averageBpPair(array $rows): ?array
    {
        if (! isset($rows[1], $rows[2])) {
            return null;
        }
        $sysList = [$rows[1]];
        $diaList = [$rows[2]];
        if (isset($rows[3], $rows[4])) {
            $sysList[] = $rows[3];
            $diaList[] = $rows[4];
        }

        return [array_sum($sysList) / count($sysList), array_sum($diaList) / count($diaList)];
    }

    private function hadPriorHighBp(array $history, ?int $age, bool $knownHighBp): bool
    {
        $bpHistory = $history['TREND-BP-01B'] ?? [];
        foreach ($bpHistory as $day => $entry) {
            $pair = $this->averageBpPair($entry['rows']);
            if ($pair === null) {
                continue;
            }
            $isHome = in_array(1, $history['TREND-BP-01A'][$day]['options'] ?? [], true);
            [$sysCut, $diaCut] = $isHome
                ? (($age !== null && $age >= 80 && $knownHighBp) ? [145, 85] : [135, 85])
                : (($age !== null && $age >= 80 && $knownHighBp) ? [150, 90] : [140, 90]);
            if ($pair[0] >= $sysCut || $pair[1] >= $diaCut) {
                return true;
            }
        }

        return false;
    }

    private function sugarAboveTarget(float $mgDl, ?int $timingOption): bool
    {
        return match ($timingOption) {
            1 => $mgDl > 130,
            default => $mgDl >= 180,
        };
    }

    private function hadPriorHighSugar(array $history): bool
    {
        foreach ($history['TREND-SUGAR-01R'] ?? [] as $day => $entry) {
            if ($entry['value'] === null) {
                continue;
            }
            $timing = $history['TREND-SUGAR-01B'][$day]['options'][0] ?? null;
            if ($this->sugarAboveTarget($entry['value'], $timing)) {
                return true;
            }
        }

        return false;
    }

    private function priorWeightBaseline(array $history, array $sections, string $today, ?string $profileBodySavedOn = null): ?float
    {
        $candidates = [];

        foreach ($history['TREND-WEIGHT-01'] ?? [] as $entry) {
            if ($entry['value'] !== null && is_numeric($entry['value'])) {
                $candidates[] = (float) $entry['value'];
            }
        }

        $bodyDate = $sections['body']['date'] ?? $profileBodySavedOn;
        $profileKg = $sections['body']['weight_kg'] ?? null;
        if (is_numeric($profileKg) && is_string($bodyDate) && $bodyDate !== '') {
            try {
                $parsed = CarbonImmutable::parse($bodyDate);
                if ($parsed->toDateString() <= $today && $parsed->diffInDays($today) <= 180) {
                    $candidates[] = (float) $profileKg;
                }
            } catch (\Throwable) {
                // Ignore malformed profile body date.
            }
        }

        return $candidates !== [] ? max($candidates) : null;
    }

    private function hasMetabolicComorbidity(array $sections): bool
    {
        $c = $sections['conditions'] ?? [];
        foreach (['diabetes', 'prediabetes', 'high_bp', 'high_cholesterol', 'heart_attack', 'heart_failure', 'stroke'] as $key) {
            if (($c[$key]['status'] ?? null) === 'yes') {
                return true;
            }
        }

        return false;
    }

    private function isPregnant(array $sub, array $history, array $sections, ?string $profileSavedOn, string $today): bool
    {
        $gateAnswer = null;
        if (! empty($sub['GATE-PREG-01']['options'])) {
            $gateAnswer = ['date' => $today, 'options' => $sub['GATE-PREG-01']['options']];
        } elseif (! empty($history['GATE-PREG-01'])) {
            $gateDay = array_key_first($history['GATE-PREG-01']);
            $gateAnswer = ['date' => $gateDay, 'options' => $history['GATE-PREG-01'][$gateDay]['options']];
        }

        return PregnancyWeeks::isPregnant($gateAnswer, $sections, $profileSavedOn, $today);
    }

    private function ageYears(array $sections, string $today): ?int
    {
        $birthYear = $sections['body']['birth_year'] ?? null;

        return is_numeric($birthYear) ? ((int) substr($today, 0, 4) - (int) $birthYear) : null;
    }

    private function safeProfile(User $user): mixed
    {
        try {
            return $this->profiles->get($user);
        } catch (\Throwable $e) {
            Log::warning('numeric warnings: profile skipped', ['user_id' => $user->id, 'error' => get_class($e)]);

            return null;
        }
    }
}
