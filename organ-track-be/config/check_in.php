<?php

/*
 * Check-in v3 settings (docs/superpowers/specs/2026-12-06-question-delivery-v3-design.md).
 * The Burmese in `levels` is drafted without a native speaker: needs native check.
 */
return [
    'max_cards' => 12,
    'gates_per_day' => 3,
    'gate_recheck_days' => 90,
    'sweep_code' => 'SIGN-SCREEN-01',
    'sweep_cadence_days' => 7,

    // Asked in this order, at most `gates_per_day` a day.
    'gate_order' => [
        'GATE-PREG-01', 'GATE-MED-01', 'GATE-DIAB-01',
        'GATE-TOB-01', 'GATE-BETEL-01', 'GATE-ALC-01', 'GATE-BPDEV-01',
    ],

    // Asked on every check-in.
    'core' => [
        'ACT-SLEEP-01', 'ACT-DRINK-01', 'ACT-DRINK-02', 'ACT-FOOD-01',
        'ACT-FOOD-03', 'ACT-FOOD-05', 'ACT-MOVE-01',
    ],

    // Reserved slot: both questions, together, when due.
    'mood' => ['MOOD-PHQ-01', 'MOOD-GAD-01'],

    // Most urgent first. Texts are filled in from the bank by Task 5.
    'level_order' => [
        'emergency_now', 'urgent_today', 'within_2_days',
        'within_2_weeks', 'see_soon', 'watch',
    ],
    'levels' => [],
];
