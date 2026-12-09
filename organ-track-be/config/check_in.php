<?php

/*
 * Check-in v3 settings (docs/superpowers/specs/2026-12-06-question-delivery-v3-design.md).
 * The Burmese in `levels` is drafted without a native speaker: needs native check.
 */
return [
    'max_cards' => 12,
    'gates_per_day' => 3,
    'sweep_code' => 'SIGN-SCREEN-01',
    'sweep_cadence_days' => 7,

    // Asked in this order, at most `gates_per_day` a day.
    'gate_order' => [
        'GATE-PREG-01', 'GATE-MED-01', 'GATE-DIAB-01',
        'GATE-TOB-01', 'GATE-BETEL-01', 'GATE-ALC-01', 'GATE-BPDEV-01',
    ],

    // Asked on every check-in.
    'core' => [
        'ACT-SLEEP-01', 'ACT-DRINK-01', 'ACT-DRINK-02', 'ACT-FOOD-01', 'ACT-FOOD-03', 'ACT-FOOD-05', 'ACT-MOVE-01',
    ],

    // Reserved slot: both questions, together, when due (inactive until Phase 2).
    'mood' => ['MOOD-PHQ-01', 'MOOD-GAD-01'],

    // Most urgent first. Texts are filled in from the bank by Task 5.
    // Warning signs that stay open until the user says they saw a doctor, and the fever watch.
    'open_signs' => [
        'fever_option' => 25,
        'fever_code' => 'SIGN-FEVER-01',
        'fever_questions' => ['SIGN-FEVER-01A', 'SIGN-FEVER-01B'],
        // Days asked after the user says the fever has gone. The bank says "a few days"; 3 is the design's own cautious choice.
        'fever_days_after' => 3,
        'serious_levels' => ['emergency_now', 'urgent_today'],
        // Additional non-fever clinical codes whose serious alerts open follow-up tracking alongside sweep signs.
        'serious_codes' => [
            'SYMPTOM',
            'TREND-BP-01B', 'TREND-BP-01C',
            'TREND-SUGAR-01R', 'TREND-SUGAR-01C',
            'TREND-WEIGHT-01', 'TREND-WEIGHT-01B',
            'ACT-PAIN-02', 'ACT-PAIN-02B',
        ],
    ],

    'level_order' => [
        'emergency_now', 'urgent_today', 'within_2_days',
        'within_2_weeks', 'see_soon', 'watch',
    ],
    'levels' => [
        'emergency_now' => [
            'en' => 'Call 192 or your local charity ambulance, or go to the nearest hospital emergency room now. Do not drive yourself.',
            'mm' => '၁၉၂ သို့မဟုတ် နီးစပ်ရာ ပရဟိတ လူနာတင်ယာဉ် ခေါ်ပါ၊ ဒါမှမဟုတ် အနီးဆုံး ဆေးရုံ အရေးပေါ်ဌာနသို့ ချက်ချင်း သွားပါ။ ကိုယ်တိုင် ကား/ဆိုင်ကယ် မမောင်းပါနဲ့။',
        ],
        // The five phrases below are drafted, not from the bank: needs native check.
        'urgent_today' => [
            'en' => 'See a doctor, or go to a clinic or hospital, today.',
            'mm' => 'ဒီနေ့ပဲ ဆရာဝန်နဲ့ ပြပါ၊ ဒါမှမဟုတ် ဆေးခန်း သို့မဟုတ် ဆေးရုံကို ဒီနေ့ သွားပါ။',
        ],
        'within_2_days' => [
            'en' => 'See a doctor within 2 days, so they can arrange urgent tests.',
            'mm' => '၂ ရက်အတွင်း ဆရာဝန်နဲ့ ပြပါ၊ စစ်ဆေးမှုတွေ အမြန် စီစဉ်နိုင်ဖို့ပါ။',
        ],
        'within_2_weeks' => [
            'en' => 'See a doctor within 2 weeks, so they can arrange tests.',
            'mm' => '၂ ပတ်အတွင်း ဆရာဝန်နဲ့ ပြပါ၊ စစ်ဆေးမှုတွေ စီစဉ်နိုင်ဖို့ပါ။',
        ],
        'see_soon' => [
            'en' => 'Book a visit with a doctor or health worker soon.',
            'mm' => 'မကြာခင် ဆရာဝန် သို့မဟုတ် ကျန်းမာရေးဝန်ထမ်းနဲ့ ပြဖို့ ရက်ချိန်းယူပါ။',
        ],
        'watch' => [
            'en' => 'Keep watching. We will ask again at your next check-in.',
            'mm' => 'ဆက်ကြည့်ပါ။ နောက်ထပ် စစ်ဆေးတဲ့အခါ ထပ်မေးပါမယ်။',
        ],
    ],
];
