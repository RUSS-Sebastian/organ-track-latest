<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\SmallStepService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SmallStepController extends Controller
{
    public function __construct(private SmallStepService $smallSteps)
    {
    }

    public function today(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'today' => ['nullable', 'string', 'date_format:Y-m-d'],
        ]);

        $date = $validated['today'] ?? now()->toDateString();

        return response()->json($this->smallSteps->today($request->user(), $date));
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'habit_code' => ['nullable', 'string', 'max:40'],
            'title_en' => ['required', 'string', 'max:120'],
            'title_mm' => ['nullable', 'string', 'max:180'],
            'today' => ['nullable', 'string', 'date_format:Y-m-d'],
        ]);

        $today = $validated['today'] ?? now()->toDateString();

        return response()->json([
            'active' => $this->smallSteps->setStep($request->user(), $validated, $today),
        ]);
    }

    public function check(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:done,not_today,clear'],
            'date' => ['nullable', 'string', 'date_format:Y-m-d'],
        ]);

        $date = $validated['date'] ?? now()->toDateString();
        $active = $this->smallSteps->checkIn($request->user(), $validated['status'], $date);

        if ($active === null) {
            return response()->json(['message' => 'No active small step found'], 404);
        }

        return response()->json(['active' => $active]);
    }
}
