<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

/**
 * The AI call of the daily check-in note (used by GenerateDailyHealthReportJob).
 */
class AiReportService
{
    private const MAX_LENGTH = 600;

    public function __construct(private OpenRouterClient $client)
    {
    }

    /** @return array{en: string, mm: string}|null null if the call failed or the reply is not a note */
    public function generateDailyNote(string $prompt): ?array
    {
        $decoded = $this->client->chatJson($prompt, 'Daily Note AI');
        if ($decoded === null) {
            return null;
        }

        $note = [];
        foreach (['en', 'mm'] as $language) {
            $text = is_string($decoded[$language] ?? null) ? trim($decoded[$language]) : '';
            if ($text === '' || mb_strlen($text) > self::MAX_LENGTH) {
                Log::error('Daily Note AI: Reply is not a usable note', ['language' => $language]);

                return null;
            }
            $note[$language] = $text;
        }

        return $note;
    }

    /** The app never advises drinking extra water (unsafe in heart or kidney failure). */
    public static function advisesWaterText(string $en, string $mm = ''): bool
    {
        // The Burmese pattern skips words that only contain the same letters (ရေး, အရေ…, ရေတွက်).
        return ($en !== '' && preg_match('/\b(water|fluids?|hydrat\w*)\b/i', $en) === 1)
            || ($mm !== '' && preg_match('/(?<!အ)ရေ(?!း|ပြား|တွက်|ချိ)[^။]{0,25}?သောက်/u', $mm) === 1);
    }

    /** Remove any fluid-drinking recommendations from a Symptom AI response while keeping everything else intact. */
    public static function stripWaterAdvice(array $aiResult): array
    {
        foreach (['immediate_recommendations', 'lifestyle_adjustments', 'possible_indicators', 'seek_medical_help_if'] as $key) {
            if (! is_array($aiResult[$key] ?? null)) {
                continue;
            }
            $aiResult[$key] = array_values(array_filter(
                $aiResult[$key],
                fn ($line) => ! is_string($line) || ! self::advisesWaterText($line)
            ));
        }

        return $aiResult;
    }
}
