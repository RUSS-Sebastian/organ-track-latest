<?php

namespace App\Jobs;

use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\Organ;
use App\Models\OrganScoreHistory;
use App\Prompts\DailyHealthReportPrompt;
use App\Services\AiReportService;
use App\Services\OrganScoreService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Database\Eloquent\Collection;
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
    public const DEFAULT_SCORE = OrganScoreService::DEFAULT_SCORE;

    protected $healthReportId;
    protected $formattedQA;
    protected $prevScores;
    protected $genderOrgan;

    /** Organs the user had removed when the report was submitted (read from the report's snapshot). */
    protected array $removedOrgans = [];

    public function __construct($healthReportId, $formattedQA, $prevScores, $genderOrgan)
    {
        $this->healthReportId = $healthReportId;
        $this->formattedQA = $formattedQA;
        $this->prevScores = $prevScores;
        $this->genderOrgan = $genderOrgan;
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

        // The profile summary and removed organs live only in the report's encrypted
        // snapshot, never in the queue payload or job_params. No snapshot (no profile,
        // or wiped by consent off / clear) means no summary and no removed organs.
        $snapshot = $report->profile_snapshot;
        $profileSummary = is_array($snapshot) && is_string($snapshot['summary'] ?? null) ? $snapshot['summary'] : null;
        $this->removedOrgans = is_array($snapshot) && is_array($snapshot['removed'] ?? null)
            ? array_values(array_filter($snapshot['removed'], 'is_string'))
            : [];

        // A removed organ is neither asked for nor given a previous score.
        $prevScores = array_diff_key($this->prevScores, array_flip($this->removedOrgans));

        $prompt = DailyHealthReportPrompt::build(
            $this->formattedQA,
            $prevScores,
            $this->genderOrgan,
            $profileSummary,
            $this->removedOrgans,
        );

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
     * Match the AI's organs to the expected organs (15, minus any removed) and bound their scores.
     *
     * Organ IDs come from the `organs` table. Returns [organ_id => organ data]
     * with a canonical `name` and a bounded integer `score`. Organ names are
     * matched case-insensitively; extra or unknown organs (including a removed
     * organ the AI returned anyway) are ignored.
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

        $organs = Organ::orderBy('id')->get(['id', 'name', 'gender']);
        $organIds = $organs->pluck('id', 'name');

        // Without this, an empty table would quietly expect only the gender organ.
        if ($organs->where('gender', 'common')->isEmpty()) {
            throw new \RuntimeException('The organs table has no common organs (run the OrganSeeder)');
        }

        $normalized = [];
        $missing = [];

        foreach ($this->expectedOrganNames($organs) as $name) {
            $organ = $byName[mb_strtolower($name)] ?? null;
            $organId = $organIds[$name] ?? null;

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
     * The 14 common organs plus the user's gender-specific organ, without
     * the organs the user had removed.
     */
    protected function expectedOrganNames(Collection $organs): array
    {
        $names = [...$organs->where('gender', 'common')->pluck('name')->all(), $this->genderOrgan];

        return array_values(array_diff($names, $this->removedOrgans));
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