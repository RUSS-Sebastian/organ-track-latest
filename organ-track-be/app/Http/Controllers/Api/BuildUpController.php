<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ClinicSummaryService;
use App\Services\DailyCheckInService;
use App\Services\HabitBuildUpService;
use App\Services\OpenSignService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;

/**
 * Which habits are building up on each of the signed-in user's organs.
 */
class BuildUpController extends Controller
{
    public function __construct(
        private HabitBuildUpService $buildUp,
        private ClinicSummaryService $clinicSummary,
        private OpenSignService $openSigns,
    ) {
    }

    public function index(Request $request)
    {
        $date = $this->date($request);
        $user = $request->user();
        $start = CarbonImmutable::parse($date)->subDays(29)->toDateString();
        $series = $this->clinicSummary->measurementsFor($user, $start, $date);

        return response()->json([
            'date' => $date,
            'organs' => $this->buildUp->summaries($user, $date),
            'open_signs' => $this->openSigns->activeSummaries($user, $date),
            'measurements' => [
                'bp' => $series['bp'],
                'sugar' => $series['sugar'],
                'weight' => $series['weight'],
            ],
        ]);
    }

    public function show(Request $request, int $organId)
    {
        $detail = $this->buildUp->detail($request->user(), $organId, $this->date($request));

        return $detail === null
            ? response()->json(['message' => 'Organ not found'], 404)
            : response()->json($detail);
    }

    /** The device's date when it is within a day of the server's, otherwise the server's. */
    private function date(Request $request): string
    {
        $server = now()->toDateString();
        $today = $request->query('today');

        return is_string($today) && DailyCheckInService::closeToToday($today, $server) ? $today : $server;
    }
}
