<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AiReport;
use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Services\AiTranslationService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

/**
 * Burmese version of an AI report's text, made on first request and saved.
 * Thin: the work is in AiTranslationService.
 */
class AiTranslationController extends Controller
{
    /** POST /organ-report-specific/{organId}/translate  {date: YYYY-MM-DD} */
    public function organReport(Request $request, $organId, AiTranslationService $translator)
    {
        $date = $request->validate(['date' => 'required|date_format:Y-m-d'])['date'];

        $report = HealthReport::where('user_id', Auth::id())
            ->whereDate('report_date', $date)
            ->latest()
            ->first();

        $row = $report
            ? HealthReportOrgan::where('health_report_id', $report->id)->where('organ_id', $organId)->first()
            : null;

        if (!$row) {
            return response()->json(['message' => 'Organ report not found'], 404);
        }

        $mm = $translator->organReport($row);

        return $mm === null
            ? $this->unavailable()
            : response()->json(['mm' => AiTranslationService::organPayload($mm)]);
    }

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
