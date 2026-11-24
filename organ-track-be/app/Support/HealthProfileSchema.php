<?php

namespace App\Support;

/**
 * Canonical section and item keys of the personal health profile.
 *
 * The frontend keeps a copy in src/components/healthProfile/schemaKeys.json;
 * tests/fixtures/health-profile-keys.json is checked against both.
 */
final class HealthProfileSchema
{
    /** Section keys, in form order. */
    public const SECTIONS = [
        'body', 'conditions', 'medicines', 'operations', 'sex_health',
        'allergies', 'lifestyle', 'family', 'readings',
    ];

    /** Organs whose removal changes the stored scores (key => organs.name). */
    public const REMOVABLE_SCORED = [
        'gallbladder' => 'Gall Bladder',
        'uterus_ovaries' => 'Uterus',
        'prostate' => 'Prostate',
    ];

    /** Organs the user can mark as removed (operations.removed). */
    public const REMOVABLE = [
        'gallbladder', 'appendix', 'kidney', 'uterus_ovaries', 'prostate', 'stomach_bowel',
    ];

    /** Groups for the "none of these" answer in conditions (conditions.none_groups). */
    public const CONDITION_GROUPS = [
        'heart', 'sugar', 'lungs', 'liver', 'kidney', 'gut', 'brain', 'bones', 'blood', 'skin', 'other',
    ];

    /** Maximum length of any free-text answer. */
    public const TEXT_MAX = 120;

    private const CONDITIONS = [
        'high_bp', 'high_cholesterol', 'heart_attack', 'heart_failure', 'irregular_heartbeat', 'stroke',
        'diabetes', 'prediabetes', 'thyroid', 'gout', 'asthma', 'copd', 'tuberculosis',
        'hepatitis_b', 'hepatitis_c', 'fatty_liver', 'cirrhosis', 'kidney_disease', 'kidney_stones',
        'urine_infections', 'gastritis_ulcer', 'acid_reflux', 'gallstones', 'pancreatitis', 'ibs_ibd',
        'epilepsy', 'migraine', 'depression', 'anxiety', 'memory', 'arthritis', 'osteoporosis',
        'anaemia', 'thalassaemia', 'bleeding', 'eczema', 'psoriasis', 'cancer', 'hiv', 'other',
    ];

    private const MEDICINES = [
        'blood_pressure', 'diabetes_tablets', 'insulin', 'cholesterol', 'blood_thinner', 'heart_other',
        'painkillers', 'steroids', 'stomach_acid', 'thyroid', 'inhalers', 'tb', 'hiv', 'hepatitis',
        'sleep_mental', 'hormones', 'traditional', 'vitamins', 'unknown_purpose', 'other',
    ];

    private const SEX_HEALTH = [
        // Female.
        'pregnant', 'pregnancy_weeks', 'due_date', 'breastfeeding', 'periods', 'menopause_age',
        'pregnancy_diabetes_bp', 'pcos', 'fibroids', 'endometriosis',
        // Male.
        'enlarged_prostate', 'prostate_cancer', 'night_urination',
    ];

    private const ALLERGIES = [
        'penicillin', 'sulfa', 'painkillers', 'other_medicine', 'foods', 'other',
    ];

    /**
     * Section => sorted item keys (extras such as none, none_groups and
     * removed included; nested maps list only their top-level keys).
     *
     * @return array<string, list<string>>
     */
    public static function keys(): array
    {
        $items = [
            'body' => ['birth_year', 'height_cm', 'weight_kg', 'waist_cm'],
            'conditions' => [...self::CONDITIONS, 'none_groups'],
            'medicines' => [...self::MEDICINES, 'none'],
            'operations' => ['removed', 'stent_bypass', 'transplant', 'other', 'hospital_12m'],
            'sex_health' => self::SEX_HEALTH,
            'allergies' => [...self::ALLERGIES, 'none'],
            'lifestyle' => ['smoking', 'betel', 'alcohol', 'hepb_vaccine', 'night_shift', 'work', 'exercise_limit'],
            'family' => ['heart_stroke_before_60', 'high_bp', 'diabetes', 'kidney', 'liver_hepb', 'cancer'],
            'readings' => ['bp', 'sugar', 'cholesterol'],
        ];

        $keys = [];
        foreach (self::SECTIONS as $section) {
            $list = $items[$section];
            sort($list);
            $keys[$section] = $list;
        }

        return $keys;
    }
}
