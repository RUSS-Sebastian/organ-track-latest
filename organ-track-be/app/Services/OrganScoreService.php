<?php

namespace App\Services;

use App\Models\Organ;
use App\Models\OrganScoreHistory;
use App\Models\User;

class OrganScoreService
{
    /** Score assumed when an organ has no saved score yet. */
    public const DEFAULT_SCORE = 75;

    /**
     * Latest saved score for each organ the user has, keyed by organ name.
     *
     * Prostate is only included for male users and Uterus only for female
     * users. Organs without any history get DEFAULT_SCORE.
     *
     * @return array<string, int|float>
     */
    public function latestScores(User $user): array
    {
        $latestScores = OrganScoreHistory::where('user_id', $user->id)
            ->orderBy('report_date', 'desc')
            ->get()
            ->unique('organ_id')
            ->keyBy('organ_id');

        $result = [];

        foreach (Organ::all() as $organ) {
            if ($organ->name === 'Prostate' && $user->gender !== 'male') continue;
            if (in_array($organ->name, ['Uterus', 'Breasts'], true) && $user->gender !== 'female') continue;

            $result[$organ->name] = $latestScores[$organ->id]->score ?? self::DEFAULT_SCORE;
        }

        return $result;
    }
}
