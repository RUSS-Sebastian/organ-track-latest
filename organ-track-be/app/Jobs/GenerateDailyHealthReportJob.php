<?php

namespace App\Jobs;

use App\Models\HealthReport;
use App\Prompts\DailyNotePrompt;
use App\Services\AiReportService;
use App\Services\HabitBuildUpService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

/**
 * Writes the short note of a daily check-in. The habit counts and warnings do not
 * depend on this job: if the AI fails, the report still completes, without a note.
 */
class GenerateDailyHealthReportJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 3;      // Retry up to 3 times
    public $backoff = 10;   // Wait 10 seconds between retries

    // The AI request can take up to 30 s to connect plus 240 s to respond
    // (OpenRouterClient). Must stay below the queue's retry_after
    // (config/queue.php), or the job may be started a second time.
    public $timeout = 280;

    // Kept so jobs queued before 2026-12 and retries still build the same way;
    // only the report id is used.
    protected $healthReportId;
    protected $formattedQA;
    protected $prevScores;
    protected $genderOrgan;

    public function __construct($healthReportId, $formattedQA, $prevScores, $genderOrgan)
    {
        $this->healthReportId = $healthReportId;
        $this->formattedQA = $formattedQA;
        $this->prevScores = $prevScores;
        $this->genderOrgan = $genderOrgan;
    }

    public function handle(AiReportService $ai, HabitBuildUpService $buildUp)
    {
        $report = HealthReport::with('user')->find($this->healthReportId);

        if (! $report) {
            Log::error('GenerateDailyHealthReportJob: Report not found', ['id' => $this->healthReportId]);

            return;
        }

        // A duplicate run must not call the AI a second time or change a finished report.
        if ($report->status === 'completed') {
            Log::info('GenerateDailyHealthReportJob: Already completed, skipping', ['id' => $report->id]);

            return;
        }

        $report->update(['status' => 'processing']);

        // The profile summary and removed organs live only in the report's encrypted
        // snapshot, never in the queue payload or job_params.
        $snapshot = $report->profile_snapshot;
        $summary = is_array($snapshot) && is_string($snapshot['summary'] ?? null) ? $snapshot['summary'] : null;
        $removed = is_array($snapshot) && is_array($snapshot['removed'] ?? null)
            ? array_values(array_filter($snapshot['removed'], 'is_string'))
            : [];
        $params = json_decode((string) $report->job_params, true);
        $warning = is_string($params['warning'] ?? null) ? $params['warning'] : null;
        $date = substr((string) $report->report_date, 0, 10);

        $note = $ai->generateDailyNote(DailyNotePrompt::build(
            $buildUp->todayEffects($report->user, $date),
            $buildUp->summaries($report->user, $date),
            $warning,
            $summary,
            $removed,
        ));

        if ($note === null) {
            // Throwing makes the job retry (if tries are left).
            throw new \Exception('AI note generation failed');
        }

        if ($this->advisesWater($note)) {
            Log::warning('GenerateDailyHealthReportJob: Note about drinking water dropped', ['id' => $report->id]);
            $note = null;
        }

        $report->update(['status' => 'completed', 'note' => $note]);
    }

    /** The app never advises extra water (it is dangerous with heart or kidney failure). */
    private function advisesWater(array $note): bool
    {
        // The Burmese pattern skips words that only contain the same letters (ရေး, အရေ…, ရေတွက်).
        return preg_match('/\b(water|fluids?|hydrat\w*)\b/i', $note['en']) === 1
            || preg_match('/(?<!အ)ရေ(?!း|ပြား|တွက်|ချိ)[^။]{0,25}?သောက်/u', $note['mm']) === 1;
    }

    /**
     * After all retries: the check-in is saved and its results come from rules, so the
     * report completes without a note and the app shows its fixed text.
     */
    public function failed(\Throwable $exception)
    {
        Log::error('GenerateDailyHealthReportJob: Note permanently failed', [
            'report_id' => $this->healthReportId,
            'error'     => $exception->getMessage(),
        ]);

        HealthReport::find($this->healthReportId)?->update(['status' => 'completed', 'note' => null]);
    }
}
