<?php

namespace App\Services;

use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Deterministic safety & triage engine for Symptom Check v2.
 *
 * Evaluates selected body areas, everyday symptom topics, emergency & urgent
 * checklists, "Not sure" caution floors, 3-tap context modifiers, and live
 * high-risk HealthProfile flags without ever downgrading clinical caution.
 */
class SymptomTriageService
{
    public const LEVEL_PRIORITY = [
        'emergency_now' => 0,
        'urgent_today' => 1,
        'within_2_days' => 2,
        'within_2_weeks' => 3,
        'see_soon' => 4,
        'watch' => 5,
    ];

    public function __construct(
        private SymptomCheckCatalog $catalog,
        private HealthProfileService $profiles,
    ) {}

    /**
     * Evaluate a submitted symptom check deterministically.
     *
     * @param  array<string, mixed>  $input
     * @return array{
     *   title_en: string,
     *   title_mm: string,
     *   primary_areas: list<string>,
     *   sensitive: bool,
     *   urgency_level: string,
     *   opens_fever_watch: bool,
     *   answers_snapshot: array<string, mixed>,
     *   triage_result: array<string, mixed>,
     * }
     */
    public function evaluate(User $user, array $input, string $checkedDate): array
    {
        $gender = (string) ($user->gender ?? 'common');
        $areasById = $this->catalog->areasById($gender);
        $topicsById = $this->catalog->topicsById($gender);

        // Build lookup map of all allowed check items (including area quick emergencies).
        $checksById = [];
        foreach ($topicsById as $topicId => $topic) {
            foreach ([...($topic['emergency_checks'] ?? []), ...($topic['urgent_checks'] ?? [])] as $check) {
                $checksById[$check['id']] = $check + [
                    'topic_id' => $topicId,
                    'topic_sensitive' => (bool) ($topic['sensitive'] ?? false),
                    'area' => $topic['area'],
                ];
            }
        }

        $selectedTopicIds = array_values(array_unique(array_filter(
            array_map('strval', (array) ($input['topic_ids'] ?? [])),
            fn (string $id) => isset($topicsById[$id])
        )));

        $selectedAreaIds = array_values(array_unique(array_filter(
            array_map('strval', (array) ($input['area_ids'] ?? [])),
            fn (string $id) => isset($areasById[$id])
        )));

        // Derive areas from selected topics if caller omitted area_ids or ensure consistency.
        foreach ($selectedTopicIds as $tid) {
            $areaId = (string) $topicsById[$tid]['area'];
            if (! in_array($areaId, $selectedAreaIds, true)) {
                $selectedAreaIds[] = $areaId;
            }
        }
        $selectedAreaIds = array_slice($selectedAreaIds, 0, 2);

        $rawEmergencyIds = array_values(array_unique(array_map('strval', (array) ($input['emergency_check_ids'] ?? []))));
        $rawUrgentIds = array_values(array_unique(array_map('strval', (array) ($input['urgent_check_ids'] ?? []))));

        $selectedCheckIds = [];
        foreach ([...$rawEmergencyIds, ...$rawUrgentIds] as $cid) {
            if (! isset($checksById[$cid])) {
                continue;
            }
            $selectedCheckIds[] = $cid;
            $tid = (string) $checksById[$cid]['topic_id'];
            if (! in_array($tid, $selectedTopicIds, true) && count($selectedTopicIds) < 3) {
                $selectedTopicIds[] = $tid;
                $aid = (string) $topicsById[$tid]['area'];
                if (! in_array($aid, $selectedAreaIds, true) && count($selectedAreaIds) < 2) {
                    $selectedAreaIds[] = $aid;
                }
            }
        }
        $selectedCheckIds = array_values(array_unique($selectedCheckIds));

        $emergencyNotSure = (bool) ($input['emergency_not_sure'] ?? false);
        $urgentNotSure = (bool) ($input['urgent_not_sure'] ?? false);
        $shortCircuited = (bool) ($input['emergency_short_circuit'] ?? false);

        $duration = isset($input['duration']) && is_string($input['duration']) ? $input['duration'] : null;
        $severity = isset($input['severity']) && is_string($input['severity']) ? $input['severity'] : null;
        $trend = isset($input['trend']) && is_string($input['trend']) ? $input['trend'] : null;

        // 1. Deterministic urgency calculation via strict max() (lowest priority number = highest urgency).
        $urgencyLevel = 'watch';
        $warnings = [];
        $triggeredCheckIds = [];
        $sensitive = false;
        $opensFeverWatch = false;

        foreach ($selectedAreaIds as $aid) {
            if (! empty($areasById[$aid]['sensitive'])) {
                $sensitive = true;
            }
        }
        foreach ($selectedTopicIds as $tid) {
            if (! empty($topicsById[$tid]['sensitive'])) {
                $sensitive = true;
            }
            if (! empty($topicsById[$tid]['opens_fever_watch'])) {
                $opensFeverWatch = true;
            }
        }

        foreach ($selectedCheckIds as $cid) {
            $check = $checksById[$cid];
            $level = (string) $check['level'];
            $isSensitive = (bool) (($check['sensitive'] ?? false) || ($check['topic_sensitive'] ?? false));
            if ($isSensitive) {
                $sensitive = true;
            }
            $urgencyLevel = $this->maxUrgency($urgencyLevel, $level);
            $triggeredCheckIds[] = $cid;

            $w = WarningFactory::custom(
                'SCV2',
                (int) $check['option_no'],
                $level,
                (string) $check['en'],
                (string) $check['mm'],
            );
            $w['sign_code'] = 'SCV2#'.$cid;
            $w['topic_id'] = (string) $check['topic_id'];
            $w['sensitive'] = $isSensitive;
            $warnings[] = $w;
        }

        // 2. Context modifiers (duration, severity, trend).
        $modifierReasons = [];
        if ($severity === 'severe' && $trend === 'getting_worse') {
            $urgencyLevel = $this->maxUrgency($urgencyLevel, 'urgent_today');
            $modifierReasons[] = [
                'code' => 'MOD_SEV_WORSE',
                'en' => 'Marked as severe and getting worse — please get checked today.',
                'mm' => 'အလွန်ပြင်းထန်ပြီး ပိုဆိုးလာနေသည်ဟု ရွေးချယ်ထားသဖြင့် ယနေ့ပင် ဆရာဝန်နှင့် ပြသသင့်ပါသည်။',
            ];
        }

        if ($trend === 'better_then_worse') {
            if (in_array('fever', $selectedTopicIds, true)) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, 'emergency_now');
                $modifierReasons[] = [
                    'code' => 'MOD_FEVER_DIP_WORSE',
                    'en' => 'Fever improved and then suddenly worsened — urgent dengue warning sign. Get emergency care right away.',
                    'mm' => 'အဖျားကျပြီးမှ ရုတ်တရက် ပိုဆိုးလာခြင်းသည် သွေးလွန်တုပ်ကွေး အရေးကြီး သတိပေးချက်ဖြစ်၍ ချက်ချင်း အရေးပေါ်ဌာနသို့ သွားပါ။',
                ];
            } else {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, 'urgent_today');
                $modifierReasons[] = [
                    'code' => 'MOD_DIP_WORSE',
                    'en' => 'Got better and then suddenly worse again — see a doctor today.',
                    'mm' => 'သက်သာပြီးမှ ရုတ်တရက် ပြန်ပိုဆိုးလာသဖြင့် ယနေ့ပင် ဆရာဝန်နှင့် ပြပါ။',
                ];
            }
        }

        if ($duration === 'over_2_weeks') {
            $floor = count(array_intersect($selectedTopicIds, ['cough_throat', 'women_health'])) > 0
                ? 'within_2_days'
                : 'within_2_weeks';
            $urgencyLevel = $this->maxUrgency($urgencyLevel, $floor);
        } elseif ($duration === '1_2_weeks' || $severity === 'moderate' || $severity === 'severe') {
            $urgencyLevel = $this->maxUrgency($urgencyLevel, 'see_soon');
        }

        // 3. "Not sure" safety rule: never yield Watch if unsure on emergency check.
        if ($emergencyNotSure && self::LEVEL_PRIORITY[$urgencyLevel] > self::LEVEL_PRIORITY['urgent_today']) {
            $urgencyLevel = $this->maxUrgency($urgencyLevel, 'urgent_today');
            $notsureWarn = WarningFactory::custom(
                'SCV2',
                991,
                'urgent_today',
                'Not sure whether emergency warning signs are present — ask someone nearby to help check or see a health worker today.',
                'အရေးပေါ် သတိပေး လက္ခဏာများ ရှိ/မရှိ မသေချာပါ — အနီးနားမှ မိသားစုဝင်တစ်ဦးအား ကူညီစစ်ဆေးခိုင်းပါ သို့မဟုတ် ယနေ့ ဆရာဝန်နှင့် ပြပါ။',
            );
            $notsureWarn['sign_code'] = 'SCV2#NOTSURE_E';
            $notsureWarn['sensitive'] = $sensitive;
            $warnings[] = $notsureWarn;
            $modifierReasons[] = [
                'code' => 'MOD_NOT_SURE_EMERGENCY',
                'en' => 'Because you tapped "Not sure" on emergency signs, ask someone near you to help check right away and do not wait if anything feels worse.',
                'mm' => 'အရေးပေါ် လက္ခဏာများတွင် "မသေချာ" ဟု ရွေးချယ်ထားသဖြင့် အနီးနားမှ တစ်ဦးဦးအား ချက်ချင်း ကူကြည့်ခိုင်းပါ၊ ပိုဆိုးလာပါက မစောင့်ဘဲ ဆေးခန်း/ဆေးရုံ သွားပါ။',
            ];
        } elseif ($urgentNotSure && self::LEVEL_PRIORITY[$urgencyLevel] > self::LEVEL_PRIORITY['within_2_days']) {
            $urgencyLevel = $this->maxUrgency($urgencyLevel, 'within_2_days');
            $modifierReasons[] = [
                'code' => 'MOD_NOT_SURE_URGENT',
                'en' => 'You tapped "Not sure" on clinic warning signs — arrange a clinic check within 2 days to stay safe.',
                'mm' => 'ဆေးခန်းပြသင့်သည့် လက္ခဏာများတွင် "မသေချာ" ဟု ရွေးချယ်ထားသဖြင့် စိတ်ချရစေရန် ၂ ရက်အတွင်း ဆရာဝန်နှင့် စစ်ဆေးပါ။',
            ];
        }

        // 4. Live high-risk HealthProfile modifiers (read without storing raw profile data).
        $riskFlags = $this->liveRiskFlags($user, $checkedDate);
        $beforeProfile = $urgencyLevel;

        foreach ($selectedTopicIds as $tid) {
            $mods = $topicsById[$tid]['high_risk_modifiers'] ?? [];
            if ($riskFlags['pregnant'] && isset($mods['pregnant_min_level'])) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, $mods['pregnant_min_level']);
            }
            if ($riskFlags['diabetes'] && isset($mods['diabetes_min_level'])) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, $mods['diabetes_min_level']);
            }
            if ($riskFlags['heart_failure'] && isset($mods['heart_failure_min_level'])) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, $mods['heart_failure_min_level']);
            }
            if ($riskFlags['heart'] && isset($mods['heart_min_level'])) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, $mods['heart_min_level']);
            }
            if ($riskFlags['kidney'] && isset($mods['kidney_min_level'])) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, $mods['kidney_min_level']);
            }
            if ($riskFlags['liver'] && isset($mods['liver_min_level'])) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, $mods['liver_min_level']);
            }
            if ($riskFlags['blood_thinner'] && isset($mods['blood_thinner_min_level'])) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, $mods['blood_thinner_min_level']);
            }
            if ($riskFlags['immunocompromised'] && isset($mods['immunocompromised_min_level'])) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, $mods['immunocompromised_min_level']);
            }
            if ($riskFlags['age_65'] && isset($mods['age_65_any_min_level'])) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, $mods['age_65_any_min_level']);
            }
            if ($riskFlags['age_65'] && $severity === 'severe' && isset($mods['age_65_severe_min_level'])) {
                $urgencyLevel = $this->maxUrgency($urgencyLevel, $mods['age_65_severe_min_level']);
            }
        }

        if ($beforeProfile !== $urgencyLevel) {
            $modifierReasons[] = [
                'code' => 'MOD_HEALTH_PROFILE',
                'en' => 'Raised caution based on your saved Health Profile background (such as age, pregnancy, or long-term condition).',
                'mm' => 'သင်၏ ကျန်းမာရေး နောက်ခံအချက်အလက် (အသက်၊ ကိုယ်ဝန် သို့မဟုတ် နာတာရှည် ရောဂါအခံ) အပေါ် မူတည်၍ ပိုမိုဂရုစိုက်ရန် အဆင့်မြှင့်တင်ထားပါသည်။',
            ];
        }

        // If urgency was escalated to serious (urgent_today / emergency_now) by context/profile without a specific checklist warning,
        // ensure Clinic Summary & OpenSignService still have a clean deterministic warning row to open.
        if (in_array($urgencyLevel, ['emergency_now', 'urgent_today'], true) && $warnings === []) {
            $topicSummaryEn = implode(', ', array_map(fn ($id) => $topicsById[$id]['title_en'] ?? $id, $selectedTopicIds)) ?: 'Symptom check';
            $topicSummaryMm = implode('၊ ', array_map(fn ($id) => $topicsById[$id]['title_mm'] ?? $id, $selectedTopicIds)) ?: 'လက္ခဏာ စစ်ဆေးမှု';
            $w = WarningFactory::custom(
                'SCV2',
                992,
                $urgencyLevel,
                "{$topicSummaryEn} (needs prompt medical review)",
                "{$topicSummaryMm} (အမြန် ဆေးခန်းပြသရန် လိုအပ်)",
            );
            $w['sign_code'] = 'SCV2#ESCALATED';
            $w['sensitive'] = $sensitive;
            $warnings[] = $w;
        }

        $warnings = WarningFactory::sort($warnings);

        // Collect deterministic safety notices & escalation watch-outs from selected topics.
        $safetyNotices = [];
        $seenNotices = [];
        $watchFor = [];
        $seenWatch = [];

        foreach ($selectedTopicIds as $tid) {
            foreach ($topicsById[$tid]['safety_notices'] ?? [] as $n) {
                if (isset($seenNotices[$n['id']])) {
                    continue;
                }
                $seenNotices[$n['id']] = true;
                $safetyNotices[] = $n;
            }
            foreach ($topicsById[$tid]['watch_for'] ?? [] as $wf) {
                $k = $wf['en'];
                if (isset($seenWatch[$k])) {
                    continue;
                }
                $seenWatch[$k] = true;
                $watchFor[] = $wf;
            }
        }

        [$titleEn, $titleMm] = $this->buildTitle($selectedTopicIds, $selectedAreaIds, $topicsById, $areasById);

        $answersSnapshot = [
            'area_ids' => $selectedAreaIds,
            'topic_ids' => $selectedTopicIds,
            'emergency_check_ids' => array_values(array_filter($selectedCheckIds, fn ($id) => ($checksById[$id]['level'] ?? '') === 'emergency_now')),
            'urgent_check_ids' => array_values(array_filter($selectedCheckIds, fn ($id) => ($checksById[$id]['level'] ?? '') !== 'emergency_now')),
            'emergency_not_sure' => $emergencyNotSure,
            'urgent_not_sure' => $urgentNotSure,
            'emergency_short_circuit' => $shortCircuited,
            'duration' => $duration,
            'severity' => $severity,
            'trend' => $trend,
        ];

        $levelCopy = config("check_in.levels.{$urgencyLevel}", config('check_in.levels.watch'));

        $triageResult = [
            'urgency_level' => $urgencyLevel,
            'action_en' => $levelCopy['en'] ?? '',
            'action_mm' => $levelCopy['mm'] ?? '',
            'warnings' => $warnings,
            'triggered_check_ids' => $triggeredCheckIds,
            'modifier_reasons' => $modifierReasons,
            'safety_notices' => $safetyNotices,
            'watch_for' => $watchFor,
            'opens_fever_watch' => $opensFeverWatch,
        ];

        return [
            'title_en' => mb_substr($titleEn, 0, 155),
            'title_mm' => mb_substr($titleMm, 0, 235),
            'primary_areas' => $selectedAreaIds,
            'sensitive' => $sensitive,
            'urgency_level' => $urgencyLevel,
            'opens_fever_watch' => $opensFeverWatch,
            'answers_snapshot' => $answersSnapshot,
            'triage_result' => $triageResult,
        ];
    }

    private function maxUrgency(string $a, string $b): string
    {
        $pa = self::LEVEL_PRIORITY[$a] ?? 99;
        $pb = self::LEVEL_PRIORITY[$b] ?? 99;

        return $pb < $pa ? $b : $a;
    }

    /** @return array<string, bool> */
    private function liveRiskFlags(User $user, string $checkedDate): array
    {
        $profile = null;
        try {
            $profile = $this->profiles->get($user);
        } catch (\Throwable) {
            $profile = null;
        }

        $sections = is_array($profile?->sections) ? $profile->sections : [];
        $conditions = is_array($sections['conditions'] ?? null) ? $sections['conditions'] : [];
        $medicines = is_array($sections['medicines'] ?? null) ? $sections['medicines'] : [];
        $body = is_array($sections['body'] ?? null) ? $sections['body'] : [];

        $hasCond = fn (string $k) => (($conditions[$k]['status'] ?? null) === 'yes');
        $hasMed = fn (string $k) => (($medicines[$k]['status'] ?? null) === 'yes');

        $age65 = false;
        $birthYear = $body['birth_year'] ?? null;
        if (is_numeric($birthYear)) {
            $year = CarbonImmutable::parse($checkedDate)->year;
            $age65 = ($year - (int) $birthYear) >= 65;
        }

        $pregnant = false;
        if ($user->gender === 'female') {
            $gateRow = DB::table('user_answers as ua')
                ->join('questions as q', 'q.id', '=', 'ua.question_id')
                ->leftJoin('question_options as qo', 'qo.id', '=', 'ua.option_id')
                ->where('ua.user_id', $user->id)
                ->whereNull('ua.ai_report_id')
                ->where('ua.answer_status', 'answered')
                ->where('q.code', 'GATE-PREG-01')
                ->whereIn('qo.option_no', [1, 2])
                ->orderByDesc('ua.answered_date')
                ->orderByDesc('ua.id')
                ->first(['ua.answered_date', 'qo.option_no']);

            $gateAnswer = $gateRow !== null
                ? ['date' => substr((string) $gateRow->answered_date, 0, 10), 'options' => [(int) $gateRow->option_no]]
                : null;
            $pregnant = PregnancyWeeks::isPregnant(
                $gateAnswer,
                $sections,
                $profile?->section_dates['sex_health'] ?? null,
                $checkedDate,
            );
        }

        return [
            'age_65' => $age65,
            'pregnant' => $pregnant,
            'diabetes' => $hasCond('diabetes'),
            'heart_failure' => $hasCond('heart_failure'),
            'heart' => $hasCond('heart_failure') || $hasCond('heart_attack') || $hasCond('irregular_heartbeat') || $hasCond('stroke'),
            'kidney' => $hasCond('kidney_disease'),
            'liver' => $hasCond('cirrhosis') || $hasCond('hepatitis_b') || $hasCond('hepatitis_c'),
            'blood_thinner' => $hasMed('blood_thinner'),
            'immunocompromised' => $hasCond('hiv') || ($hasCond('cancer') && ($conditions['cancer']['when'] ?? null) === 'now') || $hasMed('steroids'),
        ];
    }

    /** @return array{0: string, 1: string} */
    private function buildTitle(array $topicIds, array $areaIds, array $topicsById, array $areasById): array
    {
        if ($topicIds !== []) {
            $en = array_map(fn ($id) => $topicsById[$id]['title_en'] ?? $id, $topicIds);
            $mm = array_map(fn ($id) => $topicsById[$id]['title_mm'] ?? $id, $topicIds);

            return [implode(' & ', $en), implode(' နှင့် ', $mm)];
        }

        if ($areaIds !== []) {
            $en = array_map(fn ($id) => $areasById[$id]['label_en'] ?? $id, $areaIds);
            $mm = array_map(fn ($id) => $areasById[$id]['label_mm'] ?? $id, $areaIds);

            return [implode(' & ', $en), implode(' နှင့် ', $mm)];
        }

        return ['Symptom check', 'လက္ခဏာ စစ်ဆေးမှု'];
    }
}
