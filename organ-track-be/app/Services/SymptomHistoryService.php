<?php

namespace App\Services;

use App\Models\AiReport;
use App\Models\UserAnswer;

/**
 * The user's past symptom reports (ai_reports), for the history list on /track.
 */
class SymptomHistoryService
{
    public const DEFAULT_PER_PAGE = 10;
    public const MAX_PER_PAGE = 50;

    /**
     * One page of the user's symptom reports, newest first, with the organ the
     * answers were about and the AI's risk level.
     *
     * @return array{data: array<int, array<string, mixed>>, pagination: array<string, int>}
     */
    public function page(int $userId, int $perPage): array
    {
        $perPage = max(1, min(self::MAX_PER_PAGE, $perPage));

        $reports = AiReport::where('user_id', $userId)
            ->orderByDesc('answered_date')
            ->orderByDesc('id')
            ->paginate($perPage);

        $organs = $this->organsFor($reports->getCollection()->pluck('id')->all());

        $data = $reports->getCollection()->map(function (AiReport $report) use ($organs) {
            $organ = $organs[$report->id] ?? null;

            return [
                'id' => $report->id,
                'report_name' => $report->report_name,
                'answered_date' => $report->answered_date,
                'risk_level' => $report->ai_response['risk_level'] ?? 'Unknown',
                'organ_id' => $organ?->organ_id,
                'organ_name' => $organ?->organ_name,
            ];
        })->values();

        return [
            'data' => $data->all(),
            'pagination' => [
                'currentPage' => $reports->currentPage(),
                'perPage' => $reports->perPage(),
                'totalPages' => $reports->lastPage(),
                'totalItems' => $reports->total(),
            ],
        ];
    }

    /**
     * Organ of each report, read from its saved answers in one query.
     * A report normally covers one organ; if not, the lowest organ id wins.
     *
     * @param  int[]  $reportIds
     * @return array<int, object{organ_id: int, organ_name: string}>
     */
    private function organsFor(array $reportIds): array
    {
        if ($reportIds === []) {
            return [];
        }

        return UserAnswer::query()
            ->whereIn('user_answers.ai_report_id', $reportIds)
            ->join('questions', 'questions.id', '=', 'user_answers.question_id')
            ->join('organs', 'organs.id', '=', 'questions.organ_id')
            ->select('user_answers.ai_report_id', 'organs.id as organ_id', 'organs.name as organ_name')
            ->distinct()
            ->orderBy('organs.id')
            ->get()
            ->groupBy('ai_report_id')
            ->map(fn ($rows) => $rows->first())
            ->all();
    }
}
