<?php

namespace App\Services;

/**
 * Deterministic red-flag safety net for the per-organ Symptom Tracker (/track).
 * Legacy question_options rows have no warning_level column values, so serious
 * symptoms answered there are evaluated deterministically here regardless of what
 * the AI returns (and even when OpenRouter fails).
 *
 * Needs clinician sign-off & native Burmese check before launch.
 */
final class SymptomRedFlagRules
{

    /**
     * Exact seeded Symptom option IDs (questions.json / question_options.json) mapped
     * to urgency tier and bilingual clinical wording.
     *
     * @var array<int, array{q: int, level: string, en: string, mm: string}>
     */
    private const RULES = [
        // Acute emergencies (emergency_now)
        219 => ['q' => 73, 'level' => 'emergency_now', 'en' => 'Vomited blood or black material', 'mm' => 'သွေးပါအန်ခြင်း သို့မဟုတ် ကော်ဖီရည်လို အမည်းရောင် အန်ခြင်း'],
        225 => ['q' => 75, 'level' => 'emergency_now', 'en' => 'Severe dizziness, weakness, or near-fainting with stomach pain', 'mm' => 'ဗိုက်အောင့်ခြင်းနှင့်အတူ ပြင်းထန်စွာ မူးဝေခြင်း သို့မဟုတ် မေ့မြောလုနီးပါး ဖြစ်ခြင်း'],
        3 => ['q' => 1, 'level' => 'emergency_now', 'en' => 'Severe chest pain, tightness, or discomfort', 'mm' => 'ပြင်းထန်သော ရင်ဘတ်အောင့်ခြင်း သို့မဟုတ် ကျပ်ခြင်း'],
        394 => ['q' => 132, 'level' => 'emergency_now', 'en' => 'Chest discomfort spreading to jaw, neck, shoulder, back, or arm', 'mm' => 'မေးရိုး၊ လည်ပင်း၊ ပခုံး၊ နောက်ကျော သို့မဟုတ် လက်မောင်းသို့ ပျံ့သော ရင်ဘတ်မသက်မသာဖြစ်ခြင်း'],
        396 => ['q' => 132, 'level' => 'emergency_now', 'en' => 'Chest discomfort sometimes spreading to jaw, neck, shoulder, back, or arm', 'mm' => 'မေးရိုး၊ လည်ပင်း၊ ပခုံး၊ နောက်ကျော သို့မဟုတ် လက်မောင်းသို့ ရံဖန်ရံခါ ပျံ့သော ရင်ဘတ်အောင့်ခြင်း'],
        400 => ['q' => 134, 'level' => 'emergency_now', 'en' => 'Cold sweats or nausea along with chest discomfort', 'mm' => 'ရင်ဘတ်မသက်မသာဖြစ်ခြင်းနှင့်အတူ ချွေးစေးပြန်ခြင်း သို့မဟုတ် ပျို့အန်ခြင်း'],
        402 => ['q' => 134, 'level' => 'emergency_now', 'en' => 'Occasional cold sweats or nausea along with chest discomfort', 'mm' => 'ရင်ဘတ်မသက်မသာဖြစ်ခြင်းနှင့်အတူ ရံဖန်ရံခါ ချွေးစေးပြန်ခြင်း သို့မဟုတ် ပျို့အန်ခြင်း'],
        403 => ['q' => 135, 'level' => 'emergency_now', 'en' => 'Sudden numbness or weakness on one side of the face or body', 'mm' => 'မျက်နှာ သို့မဟုတ် ခန္ဓာကိုယ် တစ်ခြမ်း ရုတ်တရက် ထုံကျင်ခြင်း သို့မဟုတ် အားနည်းခြင်း'],
        406 => ['q' => 136, 'level' => 'emergency_now', 'en' => 'Sudden trouble speaking or understanding speech', 'mm' => 'ရုတ်တရက် စကားပြောရခက်ခြင်း သို့မဟုတ် စကားနားလည်ရခက်ခြင်း'],
        408 => ['q' => 136, 'level' => 'emergency_now', 'en' => 'Episodes of sudden trouble speaking or understanding speech', 'mm' => 'ရုတ်တရက် စကားပြောရခက်ခြင်း သို့မဟုတ် စကားနားလည်ရခက်ခြင်း ဖြစ်ပွားဖူးခြင်း'],
        409 => ['q' => 137, 'level' => 'emergency_now', 'en' => 'Sudden vision loss or blurriness in one or both eyes', 'mm' => 'မျက်စိတစ်ဖက် သို့မဟုတ် နှစ်ဖက် ရုတ်တရက် အမြင်ကွယ်ခြင်း သို့မဟုတ် မှုန်ဝါးခြင်း'],
        411 => ['q' => 137, 'level' => 'emergency_now', 'en' => 'Episodes of sudden vision loss or blurriness', 'mm' => 'ရုတ်တရက် အမြင်ကွယ်ခြင်း သို့မဟုတ် မှုန်ဝါးခြင်း ဖြစ်ပွားဖူးခြင်း'],
        415 => ['q' => 139, 'level' => 'emergency_now', 'en' => 'Worst headache of life with no known cause', 'mm' => 'အကြောင်းရင်းမသိဘဲ တစ်သက်တာတွင် အဆိုးရွားဆုံး ခေါင်းကိုက်ခြင်း'],
        96 => ['q' => 32, 'level' => 'emergency_now', 'en' => 'Severe shortness of breath even at rest', 'mm' => 'အနားယူနေစဉ်မှာပင် ပြင်းထန်စွာ အသက်ရှူမဝခြင်း'],
        83 => ['q' => 28, 'level' => 'emergency_now', 'en' => 'Recent confusion or disorientation about time or place', 'mm' => 'မကြာသေးမီက အချိန် သို့မဟုတ် နေရာ မေ့လျော့စိတ်ရှုပ်ထွေးခြင်း'],
        84 => ['q' => 28, 'level' => 'emergency_now', 'en' => 'Multiple episodes of confusion or disorientation', 'mm' => 'အချိန်/နေရာ စိတ်ရှုပ်ထွေးခြင်း မကြာခဏ ဖြစ်ခြင်း'],
        469 => ['q' => 157, 'level' => 'emergency_now', 'en' => 'Very heavy bleeding soaking pads every 1–2 hours', 'mm' => '၁–၂ နာရီတိုင်း လစဉ်သုံးပစ္စည်း ရွှဲရလောက်အောင် သွေးအလွန်ဆင်းခြင်း'],
        471 => ['q' => 157, 'level' => 'emergency_now', 'en' => 'Frequent very heavy bleeding soaking pads every 1–2 hours', 'mm' => 'မကြာခဏ ၁–၂ နာရီတိုင်း ရွှဲရလောက်အောင် သွေးအလွန်ဆင်းခြင်း'],

        // Urgent same-day checks (urgent_today)
        95 => ['q' => 32, 'level' => 'urgent_today', 'en' => 'Shortness of breath even while at rest', 'mm' => 'အနားယူနေစဉ်တွင်ပင် အသက်ရှူမဝသလို ခံစားရခြင်း'],
        224 => ['q' => 75, 'level' => 'urgent_today', 'en' => 'Dizziness or weakness with stomach pain', 'mm' => 'ဗိုက်အောင့်ခြင်းနှင့်အတူ မူးဝေခြင်း သို့မဟုတ် အားနည်းခြင်း'],
        412 => ['q' => 138, 'level' => 'urgent_today', 'en' => 'Sudden dizziness, loss of balance, or coordination problems', 'mm' => 'ရုတ်တရက် မူးဝေခြင်း၊ ဟန်ချက်ပျက်ခြင်း သို့မဟုတ် လှုပ်ရှားမှု မညီညာခြင်း'],
        414 => ['q' => 138, 'level' => 'urgent_today', 'en' => 'Episodes of sudden dizziness or loss of balance', 'mm' => 'ရုတ်တရက် မူးဝေခြင်း သို့မဟုတ် ဟန်ချက်ပျက်ခြင်း ရံဖန်ရံခါ ဖြစ်ခြင်း'],
        2 => ['q' => 1, 'level' => 'urgent_today', 'en' => 'Chest pain, tightness, or discomfort', 'mm' => 'ရင်ဘတ်အောင့်ခြင်း သို့မဟုတ် ကျပ်ခြင်း'],
        466 => ['q' => 156, 'level' => 'urgent_today', 'en' => 'Chest pressure, squeezing, or pain in the last month', 'mm' => 'ပြီးခဲ့သော တစ်လအတွင်း ရင်ဘတ်ဖိထားသလို ကျပ်ခြင်း သို့မဟုတ် နာကျင်ခြင်း'],
        468 => ['q' => 156, 'level' => 'urgent_today', 'en' => 'Occasional chest pressure, squeezing, or pain', 'mm' => 'ရံဖန်ရံခါ ရင်ဘတ်ဖိကျပ်ခြင်း သို့မဟုတ် နာကျင်ခြင်း'],
        132 => ['q' => 44, 'level' => 'urgent_today', 'en' => 'Yellowing eyes or pale nails', 'mm' => 'မျက်လုံးအဖြူသား ဝါခြင်း သို့မဟုတ် လက်သည်းဖြူဖျော့ခြင်း'],
        347 => ['q' => 116, 'level' => 'urgent_today', 'en' => 'Slight yellowing of the skin or eyes', 'mm' => 'အရေပြား သို့မဟုတ် မျက်လုံး အနည်းငယ် ဝါခြင်း'],
        348 => ['q' => 116, 'level' => 'urgent_today', 'en' => 'Clear yellowing of the skin or eyes', 'mm' => 'အရေပြား သို့မဟုတ် မျက်လုံး ထင်ရှားစွာ ဝါခြင်း'],
        150 => ['q' => 50, 'level' => 'urgent_today', 'en' => 'Blood in urine or reddish-brown urine', 'mm' => 'ဆီးထဲတွင် သွေးပါခြင်း သို့မဟုတ် နီညိုရောင် သွားခြင်း'],
        381 => ['q' => 127, 'level' => 'urgent_today', 'en' => 'Blood or sediment noticed in urine', 'mm' => 'ဆီးထဲတွင် သွေး သို့မဟုတ် အနည်အနှစ် တွေ့ခြင်း'],
        448 => ['q' => 150, 'level' => 'urgent_today', 'en' => 'Blood in urine or semen', 'mm' => 'ဆီး သို့မဟုတ် သုက်ရည်တွင် သွေးပါခြင်း'],
        294 => ['q' => 98, 'level' => 'urgent_today', 'en' => 'Blood noticed in stool', 'mm' => 'ဝမ်းထဲတွင် သွေးပါခြင်း'],
        439 => ['q' => 147, 'level' => 'urgent_today', 'en' => 'Lump, swelling, or size change in a testicle', 'mm' => 'ဝှေးစေ့တွင် အကျိတ်၊ ရောင်ရမ်းခြင်း သို့မဟုတ် အရွယ်အစား ပြောင်းလဲခြင်း'],

        // Within 2 weeks (within_2_weeks)
        478 => ['q' => 160, 'level' => 'within_2_weeks', 'en' => 'Bleeding between periods or after sex', 'mm' => 'ရာသီစက်ဝန်းကြား သို့မဟုတ် အတူနေပြီးနောက် သွေးဆင်းခြင်း'],
        480 => ['q' => 160, 'level' => 'within_2_weeks', 'en' => 'Occasional bleeding between periods or after sex', 'mm' => 'ရာသီစက်ဝန်းကြား သို့မဟုတ် အတူနေပြီးနောက် ရံဖန်ရံခါ သွေးဆင်းခြင်း'],
        144 => ['q' => 48, 'level' => 'within_2_weeks', 'en' => 'Consistently dark tea-colored or cola-colored urine', 'mm' => 'ဆီးအရောင် အမြဲတမ်း လက်ဖက်ရည်ကြမ်း/ကိုလာရောင် ရင့်နေခြင်း'],
    ];

    /**
     * Evaluate submitted symptom answers for one organ/request and return WarningFactory items.
     *
     * @param  list<array{question_id: int|string, option_id: int|string}>  $pairs
     * @return list<array<string, mixed>>
     */
    public static function evaluate(array $pairs): array
    {
        $warnings = [];
        $seen = [];

        foreach ($pairs as $pair) {
            $optId = (int) ($pair['option_id'] ?? 0);
            $qId = (int) ($pair['question_id'] ?? 0);
            $rule = self::RULES[$optId] ?? null;
            if (! $rule || $rule['q'] !== $qId) {
                continue;
            }
            $key = "{$qId}#{$optId}";
            if (isset($seen[$key])) {
                continue;
            }
            $seen[$key] = true;

            $warning = WarningFactory::custom('SYMPTOM', $optId, $rule['level'], $rule['en'], $rule['mm']);
            $warning['question_id'] = $qId;
            $warnings[] = $warning;
        }

        return WarningFactory::sort($warnings);
    }

    /** Ensure AI-generated risk_level never downplays a deterministic red-flag finding. */
    public static function applyRiskFloor(array $aiResult, array $warnings): array
    {
        if ($warnings === []) {
            return $aiResult;
        }

        $levels = array_column($warnings, 'level');
        $hasSerious = array_intersect($levels, config('check_in.open_signs.serious_levels', ['emergency_now', 'urgent_today'])) !== [];
        $current = $aiResult['risk_level'] ?? 'Unknown';

        if ($hasSerious) {
            $aiResult['risk_level'] = 'High';
        } elseif (! in_array($current, ['Moderate', 'High'], true)) {
            $aiResult['risk_level'] = 'Moderate';
        }

        return $aiResult;
    }

    /** Look up EN/MM label for a persisted `SYMPTOM#<question_id>#<option_id>` sign_code. */
    public static function signLabel(string $signCode): ?array
    {
        if (! preg_match('/^SYMPTOM#(\d+)#(\d+)$/', $signCode, $m)) {
            return null;
        }
        $qId = (int) $m[1];
        $optId = (int) $m[2];
        $rule = self::RULES[$optId] ?? null;
        if (! $rule || $rule['q'] !== $qId) {
            return null;
        }

        return [
            'en' => $rule['en'],
            'mm' => $rule['mm'],
            'sensitive' => $qId >= 147,
        ];
    }

    /** Reconstruct a WarningFactory entry for a persisted `SYMPTOM#<question_id>#<option_id>` sign. */
    public static function warningForSignCode(string $signCode): ?array
    {
        if (! preg_match('/^SYMPTOM#(\d+)#(\d+)$/', $signCode, $m)) {
            return null;
        }
        $qId = (int) $m[1];
        $optId = (int) $m[2];
        $rule = self::RULES[$optId] ?? null;
        if (! $rule || $rule['q'] !== $qId) {
            return null;
        }

        $warning = WarningFactory::custom('SYMPTOM', $optId, $rule['level'], $rule['en'], $rule['mm']);
        $warning['question_id'] = $qId;

        return $warning;
    }
}
