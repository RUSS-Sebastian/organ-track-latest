<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Services\AiTranslationService;

/**
 * A symptom report as the frontend's report page expects it.
 *
 * @mixin \App\Models\AiReport
 */
class AiReportResource extends JsonResource
{
    // Return the object itself, not {"data": {...}}.
    public static $wrap = null;

    public function toArray(Request $request): array
    {
        return [
            'title' => $this->report_name,
            'date' => $this->answered_date,
            'riskLevel' => $this->ai_response['risk_level'] ?? 'Unknown',
            'indicators' => $this->ai_response['possible_indicators'] ?? [],
            'immediateRecommendations' => $this->ai_response['immediate_recommendations'] ?? [],
            'lifestyleAdjustments' => $this->ai_response['lifestyle_adjustments'] ?? [],
            'seekMedical' => $this->ai_response['seek_medical_help_if'] ?? [],
            'warnings' => $this->ai_response['warnings'] ?? [],
            // Burmese copy if it has been made already (see AiTranslationController).
            'translations' => ['mm' => AiTranslationService::savedSymptomPayload($this->ai_response)],
        ];
    }
}
