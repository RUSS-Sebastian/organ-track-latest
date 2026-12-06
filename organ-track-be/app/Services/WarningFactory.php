<?php

namespace App\Services;

use App\Models\QuestionOption;

/**
 * Builds and orders the warnings the app returns: one per ticked option that
 * carries a warning level, most urgent first.
 */
final class WarningFactory
{
    /** @return array{code: ?string, option_no: ?int, level: ?string, text_en: string, text_mm: string, sign_en: string, sign_mm: ?string} */
    public static function make(?string $code, QuestionOption $option): array
    {
        $level = config("check_in.levels.{$option->warning_level}", []);

        return [
            'code' => $code,
            'option_no' => $option->option_no,
            'level' => $option->warning_level,
            'text_en' => $level['en'] ?? '',
            'text_mm' => $level['mm'] ?? '',
            'sign_en' => $option->option_text_en,
            'sign_mm' => $option->option_text_mm,
        ];
    }

    /** @param  list<array<string, mixed>>  $warnings */
    public static function sort(array $warnings): array
    {
        $order = array_flip(config('check_in.level_order'));
        usort($warnings, fn ($a, $b) => [$order[$a['level']] ?? 99, $a['option_no']] <=> [$order[$b['level']] ?? 99, $b['option_no']]);

        return $warnings;
    }
}
