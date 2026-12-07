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
        return self::custom(
            (string) $code,
            (int) $option->option_no,
            (string) $option->warning_level,
            $option->option_text_en,
            $option->option_text_mm,
        );
    }

    /** @return array{code: string, option_no: int, level: string, text_en: string, text_mm: string, sign_en: string, sign_mm: ?string} */
    public static function custom(string $code, int $optionNo, string $level, string $signEn, ?string $signMm = null): array
    {
        $levels = config("check_in.levels.{$level}", []);

        return [
            'code' => $code,
            'option_no' => $optionNo,
            'level' => $level,
            'text_en' => $levels['en'] ?? '',
            'text_mm' => $levels['mm'] ?? '',
            'sign_en' => $signEn,
            'sign_mm' => $signMm,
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
