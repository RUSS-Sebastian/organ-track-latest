<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OpenSign;
use App\Services\DailyCheckInService;
use App\Services\OpenSignService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OpenSignController extends Controller
{
    public function snooze(Request $request, int $id, OpenSignService $openSigns): JsonResponse
    {
        $validated = $request->validate([
            'today' => ['nullable', 'string', 'date_format:Y-m-d'],
        ]);

        $sign = OpenSign::open()
            ->where('user_id', $request->user()->id)
            ->find($id);

        if (! $sign) {
            return response()->json(['message' => 'Open sign not found'], 404);
        }

        if (! $openSigns->canSnooze($sign)) {
            return response()->json(['message' => 'This warning sign cannot be snoozed'], 422);
        }

        $serverToday = CarbonImmutable::now()->toDateString();
        $date = isset($validated['today']) && DailyCheckInService::closeToToday($validated['today'], $serverToday)
            ? $validated['today']
            : $serverToday;
        $until = CarbonImmutable::createFromFormat('Y-m-d', $date)->startOfDay()->addDays(30)->toDateString();

        $sign->update(['snoozed_until' => $until]);

        return response()->json([
            'id' => $sign->id,
            'snoozed_until' => $until,
        ]);
    }
}
