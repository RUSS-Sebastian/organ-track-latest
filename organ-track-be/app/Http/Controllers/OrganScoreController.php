<?php

namespace App\Http\Controllers;

use App\Models\HealthReport;
use App\Models\User;
use App\Services\HealthProfileService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class OrganScoreController extends Controller
{
    /** Organ keys always present in the response (null = no result). */
    private const EMPTY_ORGANS = [
        "brain" => null,
        "lungs" => null,
        "stomach" => null,
        "kidney" => null,
        "heart" => null,
        "liver" => null,
        "muscles" => null,
        "intestine" => null,
        "gallBladder" => null,
        "pancreas" => null,
        "skin" => null,
        "bladder" => null,
        "bloodVessels" => null,
        "bone" => null,
        "maleOrgan" => null,
        "femaleOrgan" => null,
    ];

    /**
     * GET /latest-organ-status: status and score per organ from the user's
     * newest daily report that already has organ results. A report that is
     * still being prepared (no organs yet) is skipped, so Home keeps showing
     * the previous results instead of going empty.
     */
    public function getLatestOrganStatus(HealthProfileService $profiles)
    {
        $userId = Auth::id();
        $removedOrgans = $this->removedOrgans($profiles);

        $latestReport = HealthReport::with('organs', 'user')
            ->where('user_id', $userId)
            ->whereHas('organs')
            ->orderByDesc('report_date')
            ->first();

        if (!$latestReport) {
            return response()->json([
                "userId" => $userId,
                "gender" => null,
                "reportDate" => null,
                "organHealth" => self::EMPTY_ORGANS,
                "removedOrgans" => $removedOrgans,
            ]);
        }

        $organHealth = self::EMPTY_ORGANS;

        foreach ($latestReport->organs as $organ) {
            if (!$organ->ai_response) continue;

            $aiData = is_string($organ->ai_response) ? json_decode($organ->ai_response, true) : (array) $organ->ai_response;

            if (!$aiData || !isset($aiData['score'], $aiData['name'])) continue;

            $name = lcfirst(str_replace(' ', '', $aiData['name']));
            $score = $aiData['score'];

            if ($score >= 75) {
                $status = "Good";
            } elseif ($score >= 60) {
                $status = "Moderate";
            } else {
                $status = "Needs Attention";
            }

            $organHealth[$name] = ["status" => $status, "score" => $score];
        }

        // A removed organ shows no score, even if an older report has one.
        foreach ($removedOrgans as $key) {
            $organHealth[$key] = null;
        }
        if (in_array('prostate', $removedOrgans, true)) {
            $organHealth['maleOrgan'] = null;
        }
        if (in_array('uterus', $removedOrgans, true)) {
            $organHealth['femaleOrgan'] = null;
        }

        return response()->json([
            "userId" => $userId,
            "gender" => $latestReport->user->gender ?? null,
            "reportDate" => $latestReport->report_date,
            "organHealth" => $organHealth,
            "removedOrgans" => $removedOrgans,
        ]);
    }

    /**
     * Keys (same as organHealth) of the scored organs the user says were removed.
     * Applies with or without consent: it only changes how the app shows its own
     * data. The profile is optional, so if it cannot be read the list is empty.
     *
     * @return list<string>
     */
    private function removedOrgans(HealthProfileService $profiles): array
    {
        try {
            $user = User::find(Auth::id());
            $names = $user ? $profiles->removedScoredOrgans($profiles->get($user), (string) $user->gender) : [];
        } catch (\Throwable $e) {
            Log::warning('latest-organ-status: profile skipped', [
                'user_id' => Auth::id(),
                'error' => get_class($e),
            ]);

            return [];
        }

        return array_map(fn (string $name) => lcfirst(str_replace(' ', '', $name)), $names);
    }
}
