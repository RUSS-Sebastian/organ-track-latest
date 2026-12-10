<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AiReport;
use App\Services\AiTranslationService;
use Illuminate\Support\Facades\Auth;

/**
 * Burmese version of an AI report's text, made on first request and saved.
 * Thin: the work is in AiTranslationService.
 */
class AiTranslationController extends Controller
{
    /** POST /ai-report/{report}/translate */
    public function symptomReport($reportId, AiTranslationService $translator)
    {
        $report = AiReport::where('id', $reportId)->where('user_id', Auth::id())->first();

        if (!$report) {
            return response()->json(['message' => 'Report not found'], 404);
        }

        $mm = $translator->symptomReport($report);

        return $mm === null
            ? $this->unavailable()
            : response()->json(['mm' => AiTranslationService::symptomPayload($mm)]);
    }

    private function unavailable()
    {
        return response()->json(['message' => 'Translation is not available right now.'], 502);
    }
}
