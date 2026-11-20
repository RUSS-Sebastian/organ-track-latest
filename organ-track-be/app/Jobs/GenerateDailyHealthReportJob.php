<?php

namespace App\Jobs;

use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\OrganScoreHistory;
use App\Services\AiReportService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class GenerateDailyHealthReportJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 3;      // Retry up to 3 times
    public $backoff = 10;   // Wait 10 seconds between retries

    // The AI request can take up to 30 s to connect plus 240 s to respond
    // (AiReportService). Must stay below the queue's retry_after
    // (config/queue.php), or the job may be started a second time.
    public $timeout = 280;

    // A score may move at most this much from the previous score per day.
    public const MAX_DAILY_CHANGE = 2;

    // Score assumed when an organ has no previous score.
    public const DEFAULT_SCORE = 75;

    protected $healthReportId;
    protected $formattedQA;
    protected $prevScores;
    protected $genderOrgan;
    protected $organMap;

    public function __construct($healthReportId, $formattedQA, $prevScores, $genderOrgan, $organMap)
    {
        $this->healthReportId = $healthReportId;
        $this->formattedQA = $formattedQA;
        $this->prevScores = $prevScores;
        $this->genderOrgan = $genderOrgan;
        $this->organMap = $organMap;
    }

    public function handle(AiReportService $aiService)
    {
        $report = HealthReport::find($this->healthReportId);

        if (!$report) {
            Log::error('GenerateDailyHealthReportJob: Report not found', ['id' => $this->healthReportId]);
            return;
        }

        // A duplicate run (e.g. the queue released the job again) must not
        // call the AI a second time or change a finished report.
        if ($report->status === 'completed') {
            Log::info('GenerateDailyHealthReportJob: Already completed, skipping', ['id' => $report->id]);
            return;
        }

        $report->update(['status' => 'processing']);

        $prevScoresJson = json_encode($this->prevScores, JSON_PRETTY_PRINT);

        // ----- Build the exact same prompt you already use in submitDaily -----
        $prompt = "
            You are a medical lifestyle analysis AI.

            Your task is to analyze a user's daily habit question–answer pairs and generate a daily health report for 15 organs;

            This is NOT a medical diagnosis.

            Return ONLY valid JSON.

            ---

            ORGANS

            1. Heart
            2. Brain
            3. Lungs
            4. Liver
            5. Kidney
            6. Stomach
            7. Muscles
            8. Intestine
            9. Gall Bladder
            10. Pancreas
            11. Skin
            12. Bladder
            13. Blood Vessels
            14. Bone
            15. {$this->genderOrgan}

            ---

            USER DAILY HABIT ANSWERS

            {$this->formattedQA}

            ---

            PREVIOUS ORGAN SCORES

            {$prevScoresJson}

            ---

            SCORING RULES

            Score change must be between -2 and +2.

            for example, if current score is 65 then next score can only be between 63 and 67 including both.

            Score range must remain between 0 and 100.

            ---

            FOR EACH ORGAN RETURN

            score
            summary (1 short sentence)

            positive_effects (as short and compact as possible)
            negative_effects (as short and compact as possible)
            identified_conditions (as short and compact as possible)
            recommendations (max 5)

            ---

            JSON FORMAT

            {
                \"organs\": [
                    {
                        \"name\": \"Heart\",
                        \"score\": 66,
                        \"summary\": \"...\",
                        \"positive_effects\": [...],
                        \"negative_effects\": [...],
                        \"identified_conditions\": [...],
                        \"recommendations\": [...]
                    } 
                ]
            }

            ---

            IMPORTANT

            Return exactly 15 organs.
            Return JSON only.
            Respond **ONLY** with valid JSON.
        ";

        // Call AI service
        $result = $aiService->generateDailyHealthReportAI($prompt);

        if (!$result) {
            // Throwing an exception will cause the job to retry (if tries left)
            throw new \Exception('AI report generation failed');
        }

        // Throws (and so retries) if any expected organ is missing.
        $organs = $this->normalizeOrgans($result['organs']);

        // Save everything or nothing. updateOrCreate makes a retry after a
        // partial failure, or a duplicate run, overwrite rows instead of
        // inserting duplicates.
        DB::transaction(function () use ($report, $organs) {
            foreach ($organs as $organId => $organData) {
                HealthReportOrgan::updateOrCreate(
                    ['health_report_id' => $report->id, 'organ_id' => $organId],
                    ['ai_response' => $organData],
                );

                OrganScoreHistory::updateOrCreate(
                    ['user_id' => $report->user_id, 'organ_id' => $organId, 'report_date' => $report->report_date],
                    ['score' => $organData['score']],
                );
            }

            $report->update(['status' => 'completed']);
        });

        Log::info('GenerateDailyHealthReportJob: Completed', ['report_id' => $this->healthReportId]);
    }

    /**
     * Match the AI's organs to the 15 expected organs and bound their scores.
     *
     * Returns [organ_id => organ data] with a canonical `name` and a bounded
     * integer `score`. Organ names are matched case-insensitively; extra or
     * unknown organs are ignored.
     *
     * @throws \RuntimeException when an expected organ is missing
     */
    protected function normalizeOrgans($aiOrgans): array
    {
        $byName = [];
        foreach ((array) $aiOrgans as $organ) {
            if (is_array($organ) && isset($organ['name']) && is_string($organ['name'])) {
                $byName[mb_strtolower(trim($organ['name']))] ??= $organ;
            }
        }

        $normalized = [];
        $missing = [];

        foreach ($this->expectedOrganNames() as $name) {
            $organ = $byName[mb_strtolower($name)] ?? null;
            $organId = $this->organMap[$name] ?? null;

            if (!$organ || !$organId) {
                $missing[] = $name;
                continue;
            }

            $organ['name'] = $name;
            $organ['score'] = $this->boundScore($name, $organ['score'] ?? null);
            $normalized[$organId] = $organ;
        }

        if ($missing) {
            throw new \RuntimeException('AI response is missing organs: ' . implode(', ', $missing));
        }

        return $normalized;
    }

    /**
     * The 14 common organs plus the user's gender-specific organ.
     */
    protected function expectedOrganNames(): array
    {
        $common = array_diff(array_keys($this->organMap), ['Prostate', 'Uterus']);

        return [...array_values($common), $this->genderOrgan];
    }

    /**
     * Keep the score within MAX_DAILY_CHANGE of the previous score and
     * within 0–100. A missing or non-numeric score keeps the previous one.
     */
    protected function boundScore(string $organName, $rawScore): int
    {
        $previous = (int) round($this->prevScores[$organName] ?? self::DEFAULT_SCORE);

        if (!is_numeric($rawScore)) {
            Log::warning('GenerateDailyHealthReportJob: Invalid score, keeping previous', [
                'report_id' => $this->healthReportId,
                'organ'     => $organName,
                'score'     => $rawScore,
            ]);
            return $previous;
        }

        $score = (int) round($rawScore);
        $bounded = max($previous - self::MAX_DAILY_CHANGE, min($previous + self::MAX_DAILY_CHANGE, $score));
        $bounded = max(0, min(100, $bounded));

        if ($bounded !== $score) {
            Log::info('GenerateDailyHealthReportJob: Score adjusted', [
                'report_id' => $this->healthReportId,
                'organ'     => $organName,
                'ai_score'  => $score,
                'saved'     => $bounded,
            ]);
        }

        return $bounded;
    }

    /**
     * Handle a job failure after all retries.
     */
    public function failed(\Throwable $exception)
    {
        Log::error('GenerateDailyHealthReportJob: Permanently failed', [
            'report_id' => $this->healthReportId,
            'error'     => $exception->getMessage()
        ]);

        $report = HealthReport::find($this->healthReportId);
        if ($report) {
            $report->update(['status' => 'failed']);
        }
    }
}