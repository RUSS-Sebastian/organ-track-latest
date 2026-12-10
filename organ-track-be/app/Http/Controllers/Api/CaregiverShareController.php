<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CreateCaregiverShareRequest;
use App\Services\CaregiverShareService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CaregiverShareController extends Controller
{
    public function __construct(private CaregiverShareService $shares)
    {
    }

    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $this->shares->listForUser($request->user(), $this->resolveToday($request))
        );
    }

    public function store(CreateCaregiverShareRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $expiresInDays = isset($validated['expires_in_days']) ? (int) $validated['expires_in_days'] : 30;

        $result = $this->shares->createForUser(
            $request->user(),
            (string) $validated['label'],
            $expiresInDays
        );

        return response()->json($result, 201);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        if (! $this->shares->revokeForUser($request->user(), $id)) {
            return response()->json(['message' => 'Caregiver link not found.'], 404);
        }

        return response()->json(['message' => 'Caregiver link revoked.', 'revoked' => true]);
    }

    public function showPublic(Request $request, string $token): JsonResponse
    {
        $summary = $this->shares->publicSummaryByToken($token, $this->resolveToday($request));

        if ($summary === null) {
            return response()->json(['message' => 'This caregiver link is no longer active.'], 404);
        }

        return response()->json($summary);
    }

    private function resolveToday(Request $request): string
    {
        $tz = $request->query('tz');
        $timezone = 'Asia/Yangon';

        if (is_string($tz) && $tz !== '' && in_array($tz, \DateTimeZone::listIdentifiers(), true)) {
            $timezone = $tz;
        }

        return now($timezone)->toDateString();
    }
}
