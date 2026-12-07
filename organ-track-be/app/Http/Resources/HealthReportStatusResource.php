<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Progress of a daily report; includes the organ results once completed.
 *
 * @mixin \App\Models\HealthReport
 */
class HealthReportStatusResource extends JsonResource
{
    // Return the object itself, not {"data": {...}}.
    public static $wrap = null;

    public function toArray(Request $request): array
    {
        return [
            'health_report_id' => $this->id,
            'status' => $this->status,
            'note' => $this->note,
            'organs' => $this->when(
                $this->status === 'completed',
                fn () => $this->organs()->with('organ')->get()
            ),
        ];
    }
}
