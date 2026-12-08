<?php

namespace App\Services;

use App\Exceptions\DailyCheckInAlreadySubmitted;
use App\Jobs\GenerateDailyHealthReportJob;
use App\Models\HealthReport;
use App\Models\User;
use App\Models\UserAnswer;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Saves a daily check-in and queues its AI report.
 */
class DailyCheckInService
{
    private NumericWarningService $numericWarnings;

    public function __construct(
        private OrganScoreService $organScores,
        private HealthProfileSummary $profileSummary,
        private CheckInAnswerParser $answers,
        private OpenSignService $openSigns,
        private HabitBuildUpService $buildUp,
        ?NumericWarningService $numericWarnings = null,
    ) {
        $this->numericWarnings = $numericWarnings ?? app(NumericWarningService::class);
    }

    /**
     * Save the answers and a pending report together, then queue the job.
     *
     * @param  array  $answers  [['question_id' => int, 'option_ids' => int|int[]], ...]
     * @throws DailyCheckInAlreadySubmitted when the user already has a report for today
     * @throws \App\Exceptions\InvalidAnswer when a number answer is not valid
     */
    public function submit(User $user, array $answers, string $timezone, ?string $today = null, mixed $followUps = []): CheckInSubmission
    {
        $userId = $user->id;
        Log::info('submitDaily: Request started', ['user_id' => $userId]);

        $dt = new \DateTime('now', new \DateTimeZone($timezone));
        $now = $dt->format('Y-m-d H:i:s');
        $reportDate = $dt->format('Y-m-d');

        // File the report under the day the check-in was opened (the device's date), so one
        // opened at 23:55 and sent at 00:02 does not take the next day. A date more than a
        // day away from the server's is ignored (wrong device clock).
        if ($today !== null && self::closeToToday($today, $reportDate)) {
            $reportDate = $today;
            $now = $today.' '.$dt->format('H:i:s');
        }

        // One daily report per user per day: refuse before saving anything.
        $existingReport = $this->reportFor($userId, $reportDate);

        if ($existingReport) {
            throw new DailyCheckInAlreadySubmitted($existingReport);
        }

        $parsed = $this->answers->parse($answers, $user->gender, $userId, $now);
        $numericWarnings = $this->numericWarnings->evaluate($user, $parsed->rows, $reportDate);
        $combinedWarnings = WarningFactory::sort(array_merge($parsed->warnings, $numericWarnings));
        $formattedQA = $parsed->formattedQA();
        $answerRows = $parsed->rows;

        // Determine gender-specific organ
        $genderOrgan = $user->gender === 'male' ? 'Prostate' : 'Uterus';

        $prevScores = $this->previousScores($user, $genderOrgan);

        // The profile as it is now: a retry uses this, not the later profile.
        $snapshot = $this->profileSnapshot($user, $reportDate);

        // Save the answers and the pending HealthReport together, so a
        // rejected submission leaves no answers behind.
        $stillThere = [];
        try {
            $healthReport = DB::transaction(function () use ($answerRows, $userId, $reportDate, $formattedQA, $prevScores, $genderOrgan, $snapshot, $user, $parsed, $combinedWarnings, $followUps, &$stillThere) {
                foreach ($answerRows as $row) {
                    UserAnswer::create($row);
                }

                // Signs the user ticked stay open; the answers about open signs are applied with the report.
                // Order matters: answers about old signs first, so a sign ticked again today opens a new row.
                $this->openSigns->resolveExpired($user, $reportDate);
                $stillThere = $this->openSigns->applyFollowUps($user, $followUps, $reportDate);
                $this->openSigns->recordFeverAnswers($user, $parsed->chosen, $reportDate, $parsed->warnings);
                $this->openSigns->openFromWarnings($user, $parsed->warnings, $reportDate);

                return HealthReport::create([
                    'user_id'     => $userId,
                    'report_date' => $reportDate,
                    'status'      => 'pending',
                    'job_params'  => json_encode([
                        'formattedQA' => $formattedQA,
                        'prevScores'  => $prevScores,
                        'genderOrgan' => $genderOrgan,
                        // The most urgent warning shown, so the note never plays it down.
                        'warning'     => WarningFactory::sort(array_merge($combinedWarnings, $stillThere))[0]['level'] ?? null,
                    ]),
                    'profile_snapshot' => $snapshot,
                ]);
            });
        } catch (UniqueConstraintViolationException $e) {
            // Two submissions raced past the check above; the other one won.
            throw new DailyCheckInAlreadySubmitted($this->reportFor($userId, $reportDate));
        }

        // Dispatch job (after the transaction has committed)
        GenerateDailyHealthReportJob::dispatch(
            $healthReport->id,
            $formattedQA,
            $prevScores,
            $genderOrgan
        );

        Log::info('submitDaily: Job dispatched', ['health_report_id' => $healthReport->id]);

        // One warning per sign: a sign that is both still there and ticked again is listed once.
        $warnings = [];
        foreach (array_merge($combinedWarnings, $stillThere) as $warning) {
            $warnings[($warning['code'] ?? '').'#'.$warning['option_no']] ??= $warning;
        }

        return new CheckInSubmission($healthReport, WarningFactory::sort(array_values($warnings)), $this->todayEffects($user, $reportDate));
    }

    /** The answers are already saved: a failure here must not turn the submit into an error. */
    private function todayEffects(User $user, string $date): array
    {
        try {
            return $this->buildUp->todayEffects($user, $date);
        } catch (\Throwable $e) {
            Log::warning('submitDaily: today effects skipped', ['user_id' => $user->id, 'error' => get_class($e)]);

            return [];
        }
    }

    /** Whether $today is a real date at most one day away from $serverDate. */
    public static function closeToToday(string $today, string $serverDate): bool
    {
        $day = \DateTime::createFromFormat('!Y-m-d', $today);
        if (! $day || $day->format('Y-m-d') !== $today) {
            return false;
        }

        return abs((int) $day->diff(new \DateTime($serverDate))->format('%r%a')) <= 1;
    }

    /**
     * The encrypted snapshot saved on the report: the AI summary (null without
     * consent) and the scored organs the user had removed. Null when there is
     * nothing to keep, so users without a profile are unaffected.
     *
     * @return array{summary: ?string, removed: list<string>}|null
     */
    private function profileSnapshot(User $user, string $reportDate): ?array
    {
        // The profile is optional: if it cannot be read (e.g. APP_KEY changed) the
        // check-in goes on without it. Log the class only, never the message.
        try {
            $snapshot = $this->profileSummary->snapshot($user, Carbon::parse($reportDate));
        } catch (\Throwable $e) {
            Log::warning('submitDaily: profile snapshot skipped', [
                'user_id' => $user->id,
                'error' => get_class($e),
            ]);

            return null;
        }

        if ($snapshot['summary'] === null && $snapshot['removed'] === []) {
            return null;
        }

        return $snapshot;
    }

    private function reportFor(int $userId, string $reportDate): ?HealthReport
    {
        return HealthReport::where('user_id', $userId)
            ->where('report_date', $reportDate)
            ->first();
    }

    /**
     * The user's latest score per organ. A failure here must not block the
     * check-in, so it falls back to no previous scores.
     */
    private function previousScores(User $user, string $genderOrgan): array
    {
        try {
            $prevScores = $this->organScores->latestScores($user);
        } catch (\Exception $e) {
            Log::error('submitDaily: Failed to fetch previous organ scores', [
                'user_id' => $user->id,
                'error' => $e->getMessage()
            ]);
            $prevScores = [];
        }

        if (!isset($prevScores[$genderOrgan])) {
            $prevScores[$genderOrgan] = OrganScoreService::DEFAULT_SCORE;
        }

        return $prevScores;
    }
}
