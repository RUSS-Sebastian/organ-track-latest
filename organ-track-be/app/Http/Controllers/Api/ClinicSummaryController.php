<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ClinicSummaryService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ClinicSummaryController extends Controller
{
    public function show(Request $request, ClinicSummaryService $service): JsonResponse
    {
        $validator = Validator::make($request->query(), [
            'today' => ['required', 'date_format:Y-m-d'],
            'days' => ['nullable', 'integer', 'in:7,14,30'],
        ]);

        if ($validator->fails()) {
            $errors = $validator->errors();
            if ($errors->has('today')) {
                return response()->json(['message' => 'A valid "today" date (YYYY-MM-DD) is required'], 400);
            }

            return response()->json(['message' => 'The days parameter must be 7, 14, or 30', 'errors' => $errors], 422);
        }

        $today = CarbonImmutable::createFromFormat('Y-m-d', (string) $request->query('today'))->startOfDay();
        $days = (int) ($request->query('days') ?? 30);

        return response()->json($service->build($request->user(), $today, $days));
    }
}
