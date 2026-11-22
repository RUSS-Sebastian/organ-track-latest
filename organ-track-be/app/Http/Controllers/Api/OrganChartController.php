<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Organ;
use App\Services\OrganTrendService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class OrganChartController extends Controller
{
    /**
     * Get organ scores for chart
     * @param organId - organ id
     * @param range - 'week', 'month', 'year'
     * @param timezone - optional IANA zone (e.g. Asia/Yangon); default is the server zone
     */
    public function getOrganChart(Request $request, OrganTrendService $trends, $organId)
    {
        $user = Auth::user();
        $range = $request->query('range', 'week'); // default week

        if (!in_array($range, OrganTrendService::RANGES, true)) {
            return response()->json(['error' => 'Invalid range'], 400);
        }

        // Unknown organs, and the other gender's organ (Prostate / Uterus),
        // are not part of this user's report.
        $organ = Organ::find($organId);

        if (!$organ || !in_array($organ->gender, ['common', $user->gender], true)) {
            return response()->json(['error' => 'Organ not found'], 404);
        }

        $timezone = $trends->resolveTimezone($request->query('timezone'));
        $scores = $trends->trend($user->id, $organ->id, $range, $timezone);

        return response()->json([
            'organId' => $organId,
            'range' => $range,
            'current' => $scores['current'],   // e.g., ['2026-03-08' => 70, '2026-03-09' => 75]
            'previous' => $scores['previous'], // e.g., ['2026-03-01' => 65, ...]
        ]);
    }
}
