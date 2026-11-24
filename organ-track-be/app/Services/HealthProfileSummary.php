<?php

namespace App\Services;

use App\Models\HealthProfile;
use App\Models\User;
use App\Support\HealthProfileSchema;
use Illuminate\Support\Carbon;

/**
 * Builds the compact English "About this person" paragraph the AI receives.
 *
 * Rules: only answered items are written; "Not sure" items are listed apart; an
 * unanswered item is never turned into "No"; women's and men's items follow the
 * user's current gender; user-typed text is quoted and marked as user-written;
 * no name, email or id. Nothing here logs: the summary must never reach a log line.
 */
class HealthProfileSummary
{
    private const CONDITION_NAMES = [
        'high_bp' => 'high blood pressure',
        'high_cholesterol' => 'high cholesterol',
        'heart_attack' => 'heart attack or blocked heart arteries',
        'heart_failure' => 'heart failure',
        'irregular_heartbeat' => 'irregular heartbeat',
        'stroke' => 'stroke or mini-stroke',
        'diabetes' => 'diabetes',
        'prediabetes' => 'pre-diabetes',
        'thyroid' => 'thyroid problem',
        'gout' => 'gout or high uric acid',
        'asthma' => 'asthma',
        'copd' => 'COPD (long-term lung disease)',
        'tuberculosis' => 'tuberculosis',
        'hepatitis_b' => 'hepatitis B',
        'hepatitis_c' => 'hepatitis C',
        'fatty_liver' => 'fatty liver',
        'cirrhosis' => 'cirrhosis',
        'kidney_disease' => 'chronic kidney disease',
        'kidney_stones' => 'kidney stones',
        'urine_infections' => 'repeated urine infections',
        'gastritis_ulcer' => 'gastritis or stomach ulcer',
        'acid_reflux' => 'acid reflux',
        'gallstones' => 'gallstones',
        'pancreatitis' => 'pancreatitis',
        'ibs_ibd' => 'IBS or bowel inflammation',
        'epilepsy' => 'epilepsy',
        'migraine' => 'migraine',
        'depression' => 'depression',
        'anxiety' => 'anxiety',
        'memory' => 'memory problems',
        'arthritis' => 'arthritis',
        'osteoporosis' => 'osteoporosis',
        'anaemia' => 'anaemia',
        'thalassaemia' => 'thalassaemia',
        'bleeding' => 'bleeding problem',
        'eczema' => 'eczema',
        'psoriasis' => 'psoriasis',
        'cancer' => 'cancer',
        'hiv' => 'HIV',
        'other' => 'other condition',
    ];

    /** Condition group => [wording for "none of these", items in the group]. */
    private const CONDITION_GROUPS = [
        'heart' => ['No heart or blood vessel conditions', ['high_bp', 'high_cholesterol', 'heart_attack', 'heart_failure', 'irregular_heartbeat', 'stroke']],
        'sugar' => ['No sugar or hormone conditions', ['diabetes', 'prediabetes', 'thyroid', 'gout']],
        'lungs' => ['No lung conditions', ['asthma', 'copd', 'tuberculosis']],
        'liver' => ['No liver conditions', ['hepatitis_b', 'hepatitis_c', 'fatty_liver', 'cirrhosis']],
        'kidney' => ['No kidney or bladder conditions', ['kidney_disease', 'kidney_stones', 'urine_infections']],
        'gut' => ['No stomach or gut conditions', ['gastritis_ulcer', 'acid_reflux', 'gallstones', 'pancreatitis', 'ibs_ibd']],
        'brain' => ['No brain or mental health conditions', ['epilepsy', 'migraine', 'depression', 'anxiety', 'memory']],
        'bones' => ['No bone or muscle conditions', ['arthritis', 'osteoporosis']],
        'blood' => ['No blood conditions', ['anaemia', 'thalassaemia', 'bleeding']],
        'skin' => ['No skin conditions', ['eczema', 'psoriasis']],
        'other' => ['No cancer, HIV or other conditions', ['cancer', 'hiv', 'other']],
    ];

    private const MEDICINE_NAMES = [
        'blood_pressure' => 'blood pressure',
        'diabetes_tablets' => 'diabetes tablets',
        'insulin' => 'insulin',
        'cholesterol' => 'cholesterol',
        'blood_thinner' => 'blood thinner or daily aspirin',
        'heart_other' => 'other heart medicine',
        'painkillers' => 'painkillers most days',
        'steroids' => 'steroids',
        'stomach_acid' => 'stomach acid medicine',
        'thyroid' => 'thyroid',
        'inhalers' => 'inhalers',
        'tb' => 'TB medicine',
        'hiv' => 'HIV medicine',
        'hepatitis' => 'hepatitis medicine',
        'sleep_mental' => 'sleep or mental health medicine',
        'hormones' => 'hormones or birth-control pills',
        'traditional' => 'traditional or herbal medicine',
        'vitamins' => 'vitamins or supplements',
        'unknown_purpose' => 'medicines taken without knowing what they are for',
        'other' => 'other medicine',
    ];

    private const REMOVED_NAMES = [
        'gallbladder' => 'gallbladder',
        'appendix' => 'appendix',
        'kidney' => 'one kidney',
        'uterus_ovaries' => 'uterus or ovaries',
        'prostate' => 'prostate',
        'stomach_bowel' => 'part of stomach or bowel',
    ];

    private const REMOVED_ONLY_FOR = ['uterus_ovaries' => 'female', 'prostate' => 'male'];

    private const ALLERGY_NAMES = [
        'penicillin' => 'penicillin',
        'sulfa' => 'sulfa drugs',
        'painkillers' => 'painkillers',
        'other_medicine' => 'other medicine',
        'foods' => 'foods',
        'other' => 'something else',
    ];

    private const REACTIONS = ['rash' => 'rash', 'swelling' => 'swelling or breathing trouble'];

    private const FAMILY_NAMES = [
        'heart_stroke_before_60' => 'heart attack or stroke before 60',
        'high_bp' => 'high blood pressure',
        'diabetes' => 'diabetes',
        'kidney' => 'kidney disease',
        'liver_hepb' => 'liver disease or hepatitis B',
        'cancer' => 'cancer',
    ];

    private const WORK = [
        'sitting' => 'mostly sitting',
        'standing' => 'mostly standing or walking',
        'heavy' => 'heavy physical work',
    ];

    private const EXERCISE_LIMITS = ['none' => 'none', 'some' => 'some', 'help_walking' => 'needs help walking'];

    /** Women's yes/no items (key => wording). */
    private const FEMALE_ITEMS = [
        'pregnancy_diabetes_bp' => 'gestational diabetes or high blood pressure in the past',
        'pcos' => 'PCOS',
        'fibroids' => 'fibroids',
        'endometriosis' => 'endometriosis',
    ];

    private const NIGHT_URINATION = [
        '0' => 'does not wake at night to pass urine',
        '1' => 'wakes once at night to pass urine',
        '2plus' => 'wakes 2 or more times at night to pass urine',
    ];

    private const MAX_PREGNANCY_WEEKS = 42;

    /** Same full-term length HealthProfileService uses to set the due date. */
    private const FULL_TERM_WEEKS = 40;

    public function __construct(private HealthProfileService $profiles) {}

    /** The summary, or null when there is no profile, consent is off, or nothing is answered. */
    public function build(User $user, Carbon $today): ?string
    {
        return $this->summarise($this->profiles->get($user), (string) $user->gender, $today);
    }

    /**
     * What a daily report stores: the summary (null without consent) and the scored
     * organs the user says were removed (kept even without consent).
     *
     * @return array{summary: ?string, removed: list<string>}
     */
    public function snapshot(User $user, Carbon $today): array
    {
        $profile = $this->profiles->get($user);
        $gender = (string) $user->gender;

        return [
            'summary' => $this->summarise($profile, $gender, $today),
            'removed' => $this->profiles->removedScoredOrgans($profile, $gender),
        ];
    }

    private function summarise(?HealthProfile $profile, string $gender, Carbon $today): ?string
    {
        if ($profile === null || ! $profile->consent) {
            return null;
        }

        $sections = is_array($profile->sections) ? $profile->sections : [];
        $dates = is_array($profile->section_dates) ? $profile->section_dates : [];
        $today = $today->copy()->startOfDay();
        $notSure = [];

        [$age, $measures] = $this->body($this->section($sections, 'body'), $dates['body'] ?? null, $today);

        $stamp = fn (string $step, array $sentences): array => $this->stamp($sentences, $dates[$step] ?? null, $today);

        // Medicines state their age themselves; readings state the date each was measured.
        $rest = array_merge(
            $stamp('conditions', $this->conditions($this->section($sections, 'conditions'), $notSure)),
            $this->medicines($this->section($sections, 'medicines'), $dates['medicines'] ?? null, $today, $notSure),
            $stamp('operations', $this->operations($this->section($sections, 'operations'), $gender, $notSure)),
            $stamp('sex_health', $this->sexHealth($this->section($sections, 'sex_health'), $gender, $dates['sex_health'] ?? null, $today, $notSure)),
            $stamp('allergies', $this->allergies($this->section($sections, 'allergies'), $notSure)),
            $stamp('lifestyle', $this->lifestyle($this->section($sections, 'lifestyle'), $notSure)),
            $stamp('family', $this->family($this->section($sections, 'family'), $notSure)),
            $this->readings($this->section($sections, 'readings'), $dates['readings'] ?? null, $today),
        );

        if ($notSure !== []) {
            $rest[] = 'Not sure: '.implode(', ', $notSure);
        }

        if ($age === null && $measures === null && $rest === []) {
            return null;
        }

        $sentences = [];
        if ($age !== null) {
            $sentences[] = $age;
        }
        if ($gender === 'female' || $gender === 'male') {
            $sentences[] = ucfirst($gender);
        }
        if ($measures !== null) {
            $sentences[] = $measures;
        }

        return implode(' ', array_map(fn (string $s) => $this->sentence($s), [...$sentences, ...$rest]));
    }

    /** Add "(updated 3 months ago)" to the first sentence of a step, so each step's data age is stated once. */
    private function stamp(array $sentences, ?string $date, Carbon $today): array
    {
        $when = $this->since($date, $today);
        if ($sentences === [] || $when === null) {
            return $sentences;
        }

        $sentences[0] = rtrim($sentences[0], '. ')." (updated {$when})";

        return $sentences;
    }

    /** @return array{0: ?string, 1: ?string} the age text and the measurements text */
    private function body(array $body, ?string $date, Carbon $today): array
    {
        $age = null;
        $year = $body['birth_year'] ?? null;
        if (is_int($year) && $year >= 1900 && $year <= $today->year) {
            $years = $today->year - $year;
            $age = "Age {$years} (born {$year}".($years < 18 ? ', under 18' : '').')';
        }

        $parts = [];
        $height = $this->number($body['height_cm'] ?? null);
        $weight = $this->number($body['weight_kg'] ?? null);
        if ($height !== null && $weight !== null && $height > 0) {
            $parts[] = 'BMI '.sprintf('%.1f', $weight / (($height / 100) ** 2));
        }
        $waist = $this->number($body['waist_cm'] ?? null);
        if ($waist !== null) {
            $parts[] = 'waist '.$this->format($waist).' cm';
        }
        if ($parts === []) {
            return [$age, null];
        }

        $text = implode(', ', $parts);
        $when = $this->since($date, $today);

        return [$age, $when === null ? $text : "{$text} (updated {$when})"];
    }

    /** @return list<string> */
    private function conditions(array $conditions, array &$notSure): array
    {
        $listed = [];
        $touched = [];
        foreach (self::CONDITION_NAMES as $key => $name) {
            $item = $conditions[$key] ?? null;
            $status = $this->status($item);
            if ($status === 'yes' || $status === 'not_sure') {
                $touched[$key] = true;
            }
            if ($status === 'not_sure') {
                $notSure[] = $name;
            }
            if ($status !== 'yes') {
                continue;
            }

            $item = is_array($item) ? $item : [];
            $label = $name;
            $details = [];
            if ($key === 'diabetes') {
                $label = match ($item['type'] ?? null) {
                    'type1' => 'type 1 diabetes',
                    'type2' => 'type 2 diabetes',
                    default => 'diabetes',
                };
            }
            if ($key === 'cancer' || $key === 'other') {
                $written = $this->text($item['detail'] ?? null);
                if ($written !== null) {
                    $details[] = $this->written([$written]);
                }
            }
            $when = match ($item['when'] ?? null) {
                'now' => 'now',
                'past' => 'in the past',
                default => null,
            };
            if ($when !== null && in_array($key, ['tuberculosis', 'cancer'], true)) {
                $details[] = $when;
            }
            $treated = match ($item['treated'] ?? null) {
                'yes' => 'treated',
                'no' => 'not treated',
                'not_sure' => 'treatment not sure',
                default => null,
            };
            if ($treated !== null) {
                $details[] = $treated;
            }

            $listed[] = $details === [] ? $label : $label.' ('.implode(', ', $details).')';
        }

        $sentences = $listed === [] ? [] : ['Conditions: '.implode(', ', $listed)];

        foreach ((array) ($conditions['none_groups'] ?? []) as $group) {
            if (! is_string($group) || ! isset(self::CONDITION_GROUPS[$group])) {
                continue;
            }
            [$wording, $items] = self::CONDITION_GROUPS[$group];
            // A "none" tick that contradicts an answer in the same group is not repeated.
            if (array_intersect_key($touched, array_flip($items)) === []) {
                $sentences[] = $wording;
            }
        }

        return $sentences;
    }

    /** @return list<string> */
    private function medicines(array $medicines, ?string $date, Carbon $today, array &$notSure): array
    {
        $listed = [];
        $texts = [];
        foreach (self::MEDICINE_NAMES as $key => $name) {
            $item = $medicines[$key] ?? null;
            $status = $this->status($item);
            if ($status === 'not_sure') {
                $notSure[] = 'medicine: '.$name;
            }
            if ($status !== 'yes') {
                continue;
            }
            $listed[] = $name;
            $written = $this->text(is_array($item) ? ($item['detail'] ?? null) : null);
            if ($written !== null) {
                $texts[] = $written;
            }
        }

        if ($listed === []) {
            $none = ($medicines['none'] ?? null) === true && ! $this->anyStatus($medicines, array_keys(self::MEDICINE_NAMES));

            $when = $this->since($date, $today);

            return $none ? ['No regular medicines'.($when === null ? '' : " (updated {$when})")] : [];
        }

        $when = $this->since($date, $today);
        $text = 'Medicines'.($when === null ? '' : " (updated {$when})").': '.implode(', ', $listed);
        if ($texts !== []) {
            $text .= '; '.$this->written($texts);
        }

        return [$text];
    }

    /** @return list<string> */
    private function operations(array $operations, string $gender, array &$notSure): array
    {
        $sentences = [];

        $removed = is_array($operations['removed'] ?? null) ? $operations['removed'] : [];
        $gone = [];
        foreach (self::REMOVED_NAMES as $key => $name) {
            if (isset(self::REMOVED_ONLY_FOR[$key]) && self::REMOVED_ONLY_FOR[$key] !== $gender) {
                continue;
            }
            $status = $this->status($removed[$key] ?? null);
            if ($status === 'yes') {
                $gone[] = $name;
            } elseif ($status === 'not_sure') {
                $notSure[] = 'removal of '.$name;
            }
        }
        if ($gone !== []) {
            $sentences[] = 'Removed organs: '.implode(', ', $gone);
        }

        $did = [];
        $stent = $this->status($operations['stent_bypass'] ?? null);
        if ($stent === 'yes') {
            $did[] = 'heart stent or bypass';
        } elseif ($stent === 'not_sure') {
            $notSure[] = 'heart stent or bypass';
        }
        foreach (['transplant' => 'organ transplant', 'other' => 'other operation'] as $key => $name) {
            $item = $operations[$key] ?? null;
            $status = $this->status($item);
            if ($status === 'not_sure') {
                $notSure[] = $name;
            }
            if ($status !== 'yes') {
                continue;
            }
            $written = $this->text(is_array($item) ? ($item['detail'] ?? null) : null);
            $did[] = $written === null ? $name : "{$name} (".$this->written([$written]).')';
        }
        if ($did !== []) {
            $sentences[] = 'Operations: '.implode(', ', $did);
        }

        $stay = $this->status($operations['hospital_12m'] ?? null);
        if ($stay === 'yes') {
            $sentences[] = 'Hospital stay in the last 12 months';
        } elseif ($stay === 'not_sure') {
            $notSure[] = 'hospital stay in the last 12 months';
        }

        return $sentences;
    }

    /** @return list<string> */
    private function sexHealth(array $data, string $gender, ?string $date, Carbon $today, array &$notSure): array
    {
        $parts = [];

        if ($gender === 'female') {
            $pregnant = $data['pregnant'] ?? null;
            if ($pregnant === 'not_sure') {
                $notSure[] = 'pregnancy';
            }
            if ($pregnant === 'yes' && ! $this->pastDue($data['due_date'] ?? null, $date, $today)) {
                $parts[] = $this->pregnancy($data, $date, $today);
            }
            if (($data['breastfeeding'] ?? null) === 'yes') {
                $parts[] = 'breastfeeding';
            } elseif (($data['breastfeeding'] ?? null) === 'not_sure') {
                $notSure[] = 'breastfeeding';
            }

            $periods = $data['periods'] ?? null;
            if (in_array($periods, ['regular', 'irregular'], true)) {
                $parts[] = "periods {$periods}";
            } elseif ($periods === 'stopped') {
                $age = $this->number($data['menopause_age'] ?? null);
                $parts[] = 'periods stopped'.($age === null ? '' : ' (menopause at '.$this->format($age).')');
            } elseif ($periods === 'not_sure') {
                $notSure[] = 'periods';
            }

            foreach (self::FEMALE_ITEMS as $key => $name) {
                $this->yesNo($data[$key] ?? null, $name, $parts, $notSure);
            }

            return $parts === [] ? [] : ["Women's health: ".implode(', ', $parts)];
        }

        if ($gender === 'male') {
            $this->yesNo($data['enlarged_prostate'] ?? null, 'enlarged prostate', $parts, $notSure);

            $cancer = $data['prostate_cancer'] ?? null;
            if ($cancer === 'now') {
                $parts[] = 'prostate cancer (now)';
            } elseif ($cancer === 'past') {
                $parts[] = 'prostate cancer (in the past)';
            } elseif ($cancer === 'not_sure') {
                $notSure[] = 'prostate cancer';
            }

            $night = $data['night_urination'] ?? null;
            if (is_string($night) && isset(self::NIGHT_URINATION[$night])) {
                $parts[] = self::NIGHT_URINATION[$night];
            } elseif ($night === 'not_sure') {
                $notSure[] = 'waking at night to pass urine';
            }

            return $parts === [] ? [] : ["Men's health: ".implode(', ', $parts)];
        }

        return [];
    }

    /** "Pregnant (30 weeks, due 2027-02-01)": the weeks advance with the days since they were saved. */
    private function pregnancy(array $data, ?string $date, Carbon $today): string
    {
        $details = [];

        $due = $this->parseDate($data['due_date'] ?? null);

        $weeks = $data['pregnancy_weeks'] ?? null;
        if ($due !== null && is_int($weeks)) {
            // The due date is fixed when the weeks are first given and survives re-saves
            // of the same weeks, while the step date is re-stamped on every save. So the
            // due date is the reliable clock: completed weeks = 40 - weeks still to go.
            $daysLeft = max(0, (int) $today->diffInDays($due, false));
            $details[] = max(1, min(self::MAX_PREGNANCY_WEEKS, self::FULL_TERM_WEEKS - (int) ceil($daysLeft / 7))).' weeks';
        } elseif (is_int($weeks) && $weeks >= 1) {
            // No due date: advance the stored weeks by the whole weeks since they were saved.
            $saved = $this->parseDate($date);
            if ($saved !== null) {
                $weeks += intdiv(max(0, (int) $saved->diffInDays($today)), 7);
            }
            $details[] = min($weeks, self::MAX_PREGNANCY_WEEKS).' weeks';
        }
        if ($due !== null) {
            $details[] = 'due '.$due->toDateString();
        }

        return $details === [] ? 'Pregnant' : 'Pregnant ('.implode(', ', $details).')';
    }

    /** Past the expected due date: the pregnancy is left out until the user answers again. */
    private function pastDue(mixed $dueDate, ?string $savedOn, Carbon $today): bool
    {
        $due = $this->parseDate($dueDate);

        // No due date (weeks left empty): the pregnancy is over 42 weeks after it was saved.
        if ($due === null) {
            $saved = $this->parseDate($savedOn);

            return $saved !== null && $saved->copy()->addWeeks(42)->lt($today);
        }

        return $due !== null && $due->lt($today);
    }

    /** @return list<string> */
    private function allergies(array $allergies, array &$notSure): array
    {
        $listed = [];
        foreach (self::ALLERGY_NAMES as $key => $name) {
            $item = $allergies[$key] ?? null;
            $status = $this->status($item);
            if ($status === 'not_sure') {
                $notSure[] = "allergy to {$name}";
            }
            if ($status !== 'yes') {
                continue;
            }

            $item = is_array($item) ? $item : [];
            $details = [];
            $reaction = self::REACTIONS[$item['reaction'] ?? ''] ?? null;
            if ($reaction !== null) {
                $details[] = $reaction;
            }
            $written = $this->text($item['detail'] ?? null);
            if ($written !== null) {
                $details[] = $this->written([$written]);
            }
            $listed[] = $details === [] ? $name : $name.' ('.implode(', ', $details).')';
        }

        if ($listed === []) {
            $none = ($allergies['none'] ?? null) === true && ! $this->anyStatus($allergies, array_keys(self::ALLERGY_NAMES));

            return $none ? ['No known allergies'] : [];
        }

        return ['Allergies: '.implode(', ', $listed)];
    }

    /** @return list<string> */
    private function lifestyle(array $lifestyle, array &$notSure): array
    {
        $habits = [];

        $smoking = $lifestyle['smoking'] ?? null;
        $status = $this->status($smoking);
        $smoking = is_array($smoking) ? $smoking : [];
        $habits[] = match ($status) {
            'never' => 'never smoked',
            'former' => 'former smoker'.$this->stopped($smoking),
            'current' => 'smokes now'.$this->amount($smoking, ' cigarettes/day', 'per_day', true),
            default => null,
        };
        if ($status === 'not_sure') {
            $notSure[] = 'smoking history';
        }

        $betel = $lifestyle['betel'] ?? null;
        $status = $this->status($betel);
        $betel = is_array($betel) ? $betel : [];
        $habits[] = match ($status) {
            'never' => 'never chews betel quid',
            'former' => 'former betel quid chewer'.$this->stopped($betel),
            'current' => 'betel quid now'.$this->amount($betel, '/day', 'per_day', false),
            default => null,
        };
        if ($status === 'not_sure') {
            $notSure[] = 'betel quid use';
        }

        $alcohol = $lifestyle['alcohol'] ?? null;
        $status = $this->status($alcohol);
        $alcohol = is_array($alcohol) ? $alcohol : [];
        $habits[] = match ($status) {
            'never' => 'never drinks alcohol',
            'former' => 'former drinker'.$this->stopped($alcohol),
            'current' => 'alcohol now'.$this->amount($alcohol, ' days/week', 'days_per_week', true),
            default => null,
        };
        if ($status === 'not_sure') {
            $notSure[] = 'alcohol use';
        }

        $vaccine = $lifestyle['hepb_vaccine'] ?? null;
        $habits[] = match ($vaccine) {
            'yes' => 'hepatitis B vaccinated',
            'no' => 'not vaccinated against hepatitis B',
            default => null,
        };
        if ($vaccine === 'not_sure') {
            $notSure[] = 'hepatitis B vaccination';
        }

        $shift = $lifestyle['night_shift'] ?? null;
        $habits[] = $shift === 'yes' ? 'does night-shift work' : null;
        if ($shift === 'not_sure') {
            $notSure[] = 'night-shift work';
        }

        $sentences = [];
        $habits = array_values(array_filter($habits));
        if ($habits !== []) {
            $sentences[] = implode('; ', $habits);
        }

        $work = $lifestyle['work'] ?? null;
        if (is_string($work) && isset(self::WORK[$work])) {
            $sentences[] = 'Work: '.self::WORK[$work];
        } elseif ($work === 'not_sure') {
            $notSure[] = 'kind of work';
        }

        $limit = $lifestyle['exercise_limit'] ?? null;
        if (is_string($limit) && isset(self::EXERCISE_LIMITS[$limit])) {
            $sentences[] = 'Limits on exercise: '.self::EXERCISE_LIMITS[$limit];
        } elseif ($limit === 'not_sure') {
            $notSure[] = 'limits on exercise';
        }

        return $sentences;
    }

    /** @return list<string> */
    private function family(array $family, array &$notSure): array
    {
        $listed = [];
        foreach (self::FAMILY_NAMES as $key => $name) {
            $item = $family[$key] ?? null;
            $status = $this->status($item);
            if ($status === 'not_sure') {
                $notSure[] = "family history of {$name}";
            }
            if ($status !== 'yes') {
                continue;
            }
            $written = $this->text(is_array($item) ? ($item['detail'] ?? null) : null);
            $listed[] = $written === null ? $name : "{$name} (".$this->written([$written]).')';
        }

        return $listed === [] ? [] : ['Family: '.implode(', ', $listed)];
    }

    /** @return list<string> */
    private function readings(array $readings, ?string $sectionDate, Carbon $today): array
    {
        $listed = [];

        $bp = is_array($readings['bp'] ?? null) ? $readings['bp'] : [];
        $systolic = $this->number($bp['systolic'] ?? null);
        $diastolic = $this->number($bp['diastolic'] ?? null);
        if ($systolic !== null && $diastolic !== null) {
            $listed[] = $this->reading('BP '.$this->format($systolic).'/'.$this->format($diastolic), $bp, $sectionDate, $today);
        }

        $sugar = is_array($readings['sugar'] ?? null) ? $readings['sugar'] : [];
        $parts = [];
        $fasting = $this->number($sugar['fasting_mg_dl'] ?? null);
        if ($fasting !== null) {
            $parts[] = 'fasting sugar '.$this->format($fasting).' mg/dL';
        }
        $hba1c = $this->number($sugar['hba1c'] ?? null);
        if ($hba1c !== null) {
            $parts[] = 'HbA1c '.$this->format($hba1c).'%';
        }
        if ($parts !== []) {
            $listed[] = $this->reading(implode(', ', $parts), $sugar, $sectionDate, $today);
        }

        $cholesterol = is_array($readings['cholesterol'] ?? null) ? $readings['cholesterol'] : [];
        $total = $this->number($cholesterol['total_mg_dl'] ?? null);
        if ($total !== null) {
            $listed[] = $this->reading('total cholesterol '.$this->format($total).' mg/dL', $cholesterol, $sectionDate, $today);
        }

        return $listed === [] ? [] : ['Readings: '.implode(', ', $listed)];
    }

    /** A reading with its age: the date it was measured, else the date the step was saved. */
    private function reading(string $text, array $reading, ?string $sectionDate, Carbon $today): string
    {
        $when = $this->since(is_string($reading['date'] ?? null) ? $reading['date'] : $sectionDate, $today);

        return $when === null ? $text : "{$text} ({$when})";
    }

    /** "today", "N days ago" (under 31), "N months ago" (under 24), else "N years ago". */
    private function since(?string $date, Carbon $today): ?string
    {
        $then = $this->parseDate($date);
        if ($then === null) {
            return null;
        }

        $days = (int) $then->diffInDays($today, false);
        if ($days <= 0) {
            return 'today';
        }
        if ($days < 31) {
            return $days === 1 ? '1 day ago' : "{$days} days ago";
        }

        $months = max(1, (int) $then->diffInMonths($today, false));
        if ($months < 24) {
            return $months === 1 ? '1 month ago' : "{$months} months ago";
        }

        return (int) $then->diffInYears($today, false).' years ago';
    }

    private function parseDate(mixed $date): ?Carbon
    {
        if (! is_string($date) || ! preg_match('/^\d{4}-\d{2}-\d{2}/', $date)) {
            return null;
        }

        try {
            return Carbon::parse(substr($date, 0, 10))->startOfDay();
        } catch (\Throwable) {
            return null;
        }
    }

    /** Add a yes/no item: "yes" is written, "not_sure" is listed apart, "no" and absent are left out. */
    private function yesNo(mixed $value, string $name, array &$parts, array &$notSure): void
    {
        if ($value === 'yes') {
            $parts[] = $name;
        } elseif ($value === 'not_sure') {
            $notSure[] = $name;
        }
    }

    private function stopped(array $item): string
    {
        $year = $this->number($item['quit_year'] ?? null);

        return $year === null ? '' : ' (stopped '.$this->format($year).')';
    }

    private function amount(array $item, string $unit, string $key, bool $parenthesis): string
    {
        $value = $this->number($item[$key] ?? null);
        if ($value === null) {
            return '';
        }
        $text = $this->format($value).$unit;

        return $parenthesis ? " ({$text})" : " {$text}";
    }

    /** True when any of the given keys holds a "yes" or "not_sure" answer. */
    private function anyStatus(array $items, array $keys): bool
    {
        foreach ($keys as $key) {
            if (in_array($this->status($items[$key] ?? null), ['yes', 'not_sure'], true)) {
                return true;
            }
        }

        return false;
    }

    private function status(mixed $item): ?string
    {
        if (is_array($item)) {
            $item = $item['status'] ?? null;
        }

        return is_string($item) ? $item : null;
    }

    private function section(array $sections, string $key): array
    {
        return is_array($sections[$key] ?? null) ? $sections[$key] : [];
    }

    private function number(mixed $value): int|float|null
    {
        return is_int($value) || is_float($value) ? $value : null;
    }

    private function format(int|float $value): string
    {
        return is_float($value) && floor($value) !== $value ? rtrim(rtrim(sprintf('%.2f', $value), '0'), '.') : (string) (int) $value;
    }

    /** One line, no double quotes, capped: user text cannot break out of its quotes. */
    private function text(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $value = preg_replace('/[\p{Cc}\p{Cf}\s]+/u', ' ', $value) ?? '';
        $value = trim(str_replace('"', "'", $value));
        $value = trim(mb_substr($value, 0, HealthProfileSchema::TEXT_MAX));

        return $value === '' ? null : $value;
    }

    /** @param list<string> $texts */
    private function written(array $texts): string
    {
        return 'user-written: '.implode(', ', array_map(fn (string $t) => "\"{$t}\"", $texts));
    }

    private function sentence(string $text): string
    {
        return ucfirst(rtrim($text, '. ')).'.';
    }
}
