<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\HealthReportOrgan;
use App\Models\HealthReport;
use App\Prompts\HealthRangeAnalysisPrompt;
use App\Services\OpenRouterClient;

class HealthAnalysisController extends Controller
{
    /**
     * Prepare AI prompt for health analysis based on date range.
     */
    public function generatePrompt(Request $request)
    {
        $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
        ]);

        $userId = Auth::id();
        $startDate = $request->start_date;
        $endDate = $request->end_date;

        // Fetch all organs ai_response for this user between start_date and end_date
        $organResponses = HealthReportOrgan::whereHas('report', function ($query) use ($userId, $startDate, $endDate) {
                $query->where('user_id', $userId)
                      ->whereBetween('report_date', [$startDate, $endDate]);
            })
            ->with('organ')
            ->orderBy('report.report_date')
            ->get();
        

        // Prepare list of JSON objects for prompt
        $dataForAnalysis = $organResponses->map(function ($item) {
            $ai = $item->ai_response;
            return [
                'date' => $item->report->report_date->toDateString(),
                'name' => $item->organ->name,
                'score' => $ai['score'] ?? null,
                'summary' => $ai['summary'] ?? '',
                'positive_effects' => $ai['positive_effects'] ?? [],
                'negative_effects' => $ai['negative_effects'] ?? [],
                'identified_conditions' => $ai['identified_conditions'] ?? [],
                'recommendations' => $ai['recommendations'] ?? [],
            ];
        });

        // Encode array as JSON string with pretty print for readability
        $dataJson = json_encode($dataForAnalysis, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);

        $prompt = HealthRangeAnalysisPrompt::build($startDate, $endDate, $dataJson);

        // call AI
        $aiReport = $this->generateHealthReportAI($prompt);

        if (!$aiReport) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to generate AI report.'
            ], 500);
        }
    }


    private function generateHealthReportAI(string $prompt): ?array
    {
        // allow longer execution for AI call
        set_time_limit(240);

        $decoded = app(OpenRouterClient::class)->chatJson($prompt, 'Health Range AI');

        // Ensure organs key exists
        if ($decoded === null || !isset($decoded['organs'])) {
            \Log::error('Health Range AI: Missing organs key or failed call');
            return null;
        }

        return $decoded;
    }
}