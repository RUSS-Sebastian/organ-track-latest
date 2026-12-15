<?php

/**
 * Generates docs/reviews/CLINICIAN_REVIEW_CATALOG.md directly from the seeded check-in JSONs
 * and deterministic clinical rule files so clinicians and native Burmese reviewers can
 * sign off without reading raw PHP/JSON.
 */

$root = dirname(__DIR__, 2);
$bank = json_decode(file_get_contents($root.'/organ-track-be/database/seeders/data/check_in_bank.json'), true);
$overlay = json_decode(file_get_contents($root.'/organ-track-be/database/seeders/data/check_in_overlay.json'), true);
$links = json_decode(file_get_contents($root.'/organ-track-be/database/seeders/data/check_in_links.json'), true);
$levels = (require $root.'/organ-track-be/config/check_in.php')['levels'];

$esc = fn (?string $s): string => str_replace(["\r", "\n", '|'], [' ', ' ', '\\|'], (string) $s);

$out = [];
$out[] = '# Clinician & Native-Burmese Question & Rule Catalog';
$out[] = '';
$out[] = 'Auto-generated from `check_in_bank.json`, `check_in_overlay.json`, `check_in_links.json`, and `config/check_in.php` for side-by-side medical and Burmese linguistic review alongside [CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md](CLINICIAN_AND_BURMESE_REVIEW_CHECKLIST.md).';
$out[] = '';
$out[] = '## 1. Urgency Banner Levels (`config/check_in.php`)';
$out[] = '';
$out[] = '| Level | English Banner Text | Burmese Banner Text |';
$out[] = '|---|---|---|';
foreach ($levels as $lvl => $txt) {
    $out[] = "| `{$lvl}` | {$esc($txt['en'])} | {$esc($txt['mm'])} |";
}
$out[] = '';
$out[] = '## 2. Check-In Question Cards (`check_in_bank.json` + `check_in_overlay.json`)';
$out[] = '';

$cards = 0;
$activeCount = 0;

$renderCard = function (string $code, array $entry, array $settings, array $defaultOptions) use (&$out, &$cards, &$activeCount, $esc) {
    $cards++;
    $active = (bool) ($settings['active'] ?? false);
    if ($active) {
        $activeCount++;
    }
    $options = $defaultOptions !== [] ? $defaultOptions : ($settings['custom_options'] ?? []);
    $optionLevels = $settings['option_levels'] ?? [];
    $cadence = $settings['cadence_days'] ?? ($settings['priority'] ?? 'rule');
    $gender = $settings['gender'] ?? 'common';
    $statusTag = $active ? 'Active' : 'Inactive container';
    $sensTag = ! empty($settings['sensitive']) ? ' · **Sensitive**' : '';
    $en = $settings['text_en'] ?? $settings['question_text_en'] ?? $entry['english'] ?? '';
    $mm = $settings['text_mm'] ?? $settings['question_text_mm'] ?? $entry['burmese'] ?? '';

    $out[] = "### `{$code}` ({$statusTag} · {$gender} · cadence/slot: {$cadence}{$sensTag})";
    if ($en !== '') {
        $out[] = '- **EN:** '.$en;
    }
    if ($mm !== '') {
        $out[] = '- **MM:** '.$mm;
    }
    if (! empty($settings['triggered_by'])) {
        $out[] = '- **Trigger:** `'.json_encode($settings['triggered_by']).'`';
    }
    if ($options !== []) {
        $out[] = '';
        $out[] = '| # | English | Burmese | Warning Level | Research Note |';
        $out[] = '|---|---|---|---|---|';
        foreach ($options as $opt) {
            $no = $opt['option_no'];
            $wl = $optionLevels[(string) $no] ?? $optionLevels[$no] ?? '—';
            $oEn = $opt['english'] ?? $opt['option_text_en'] ?? '';
            $oMm = $opt['burmese'] ?? $opt['option_text_mm'] ?? '';
            $notes = $opt['meaning'] ?? '';
            $out[] = "| {$no} | {$esc($oEn)} | {$esc($oMm)} | `{$wl}` | {$esc($notes)} |";
        }
    }
    $out[] = '';
};

foreach ($bank as $entry) {
    $settings = $overlay[$entry['code']] ?? ['active' => false];
    $renderCard($entry['code'], $entry, $settings, $entry['options'] ?? []);

    foreach ($entry['parts'] ?? [] as $letter => $partOptions) {
        $partCode = $entry['code'].$letter;
        if (isset($overlay[$partCode])) {
            $renderCard($partCode, $entry, $overlay[$partCode], $partOptions);
        }
    }

    foreach ($settings['custom_parts'] ?? [] as $suffix => $part) {
        $renderCard($entry['code'].$suffix, $entry, $part, $part['custom_options'] ?? []);
    }
}

$out[] = '## 3. Habit-to-Organ Links (`check_in_links.json`)';
$out[] = '';
$out[] = '| Code | Effect | Strength | Organ | English Reason | Burmese Reason |';
$out[] = '|---|---|---|---|---|---|';
foreach ($links as $code => $entry) {
    if (str_starts_with($code, '_') || ! is_array($entry)) {
        continue;
    }
    foreach ($entry['links'] ?? [] as $link) {
        $out[] = "| `{$code}` | {$esc($link['effect'] ?? '')} | {$esc($link['strength'] ?? '')} | {$esc($link['organ'] ?? '')} | {$esc($link['reason_en'] ?? '')} | {$esc($link['reason_mm'] ?? '')} |";
    }
}
$out[] = '';

file_put_contents($root.'/docs/reviews/CLINICIAN_REVIEW_CATALOG.md', implode("\n", $out));
echo "CATALOG_GENERATED total_cards={$cards} active_cards={$activeCount}\n";
