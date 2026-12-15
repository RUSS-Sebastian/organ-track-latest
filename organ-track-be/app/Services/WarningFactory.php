<?php

namespace App\Services;

use App\Models\QuestionOption;

/**
 * Builds and orders the warnings the app returns: one per ticked option that
 * carries a warning level, most urgent first.
 */
final class WarningFactory
{
    private const SIGN_LABELS = [
        'TREND-BP-01D#2' => [
            'en' => 'Feeling dizzy or falling when standing up — ask your doctor for a standing blood-pressure check.',
            'mm' => 'ထိုင်ရာ လှဲရာမှ ထရပ်လိုက်ချိန် မူးဝေခြင်း သို့မဟုတ် လဲကျခြင်း — မတ်တပ်ရပ် သွေးပေါင်ချိန် စစ်ဆေးရန် ဆရာဝန်နှင့် ပြပါ။',
        ],
        'TREND-WEIGHT-01B#1' => [
            'en' => 'Sudden weight gain over a few days alongside a heart condition.',
            'mm' => 'နှလုံးအခြေအနေ ရှိသူတွင် ရက်အနည်းငယ်အတွင်း ကိုယ်အလေးချိန် ရုတ်တရက် တက်လာခြင်း။',
        ],
    ];

    /** @return array{code: ?string, option_no: ?int, level: ?string, text_en: string, text_mm: string, sign_en: string, sign_mm: ?string} */
    public static function make(?string $code, QuestionOption $option): array
    {
        $override = self::SIGN_LABELS["{$code}#{$option->option_no}"] ?? null;

        return self::custom(
            (string) $code,
            (int) $option->option_no,
            (string) $option->warning_level,
            $override['en'] ?? $option->option_text_en,
            $override['mm'] ?? $option->option_text_mm,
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

    /**
     * Combine warning lists, keeping the most urgent entry when the same code#option_no appears more than once.
     *
     * @param  list<array<string, mixed>>  ...$lists
     * @return list<array<string, mixed>>
     */
    public static function merge(array ...$lists): array
    {
        $all = self::sort(array_merge(...$lists));
        $merged = [];
        foreach ($all as $w) {
            $key = ($w['code'] ?? '').'#'.($w['option_no'] ?? '');
            $merged[$key] ??= $w;
        }

        return array_values($merged);
    }
}
