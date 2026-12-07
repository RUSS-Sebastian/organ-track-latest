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
}
