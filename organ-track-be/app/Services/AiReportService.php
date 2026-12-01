<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

/**
 * Daily health report AI call (used by GenerateDailyHealthReportJob).
 */
class AiReportService
{
    public function __construct(private OpenRouterClient $client)
    {
    }

    /**
     * Returns the decoded reply, or null if the call failed or the reply
     * has no `organs` key. Organ-level checks happen in the job.
     */
    public function generateDailyHealthReportAI(string $prompt): ?array
    {
        $decoded = $this->client->chatJson($prompt, 'Health Report AI');

        if ($decoded === null) {
            return null;
        }

        if (!isset($decoded['organs'])) {
            Log::error('Health Report AI: Missing organs key');
            return null;
        }

        Log::info('Health Report AI: Successfully parsed', [
            'organ_count' => count($decoded['organs']),
        ]);

        return $decoded;
    }
}
