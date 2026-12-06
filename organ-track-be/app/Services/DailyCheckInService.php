<?php

namespace App\Services;

use App\Exceptions\DailyCheckInAlreadySubmitted;
use App\Jobs\GenerateDailyHealthReportJob;
use App\Models\HealthReport;
use App\Models\Question;
use App\Models\QuestionOption;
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
    public function __construct(
        private OrganScoreService $organScores,
        private HealthProfileSummary $profileSummary,
    ) {
    }

    /**
     * Save the answers and a pending report together, then queue the job.
     *
     * @param  array  $answers  [['question_id' => int, 'option_ids' => int|int[]], ...]
     * @throws DailyCheckInAlreadySubmitted when the user already has a report for today
     */
    public function submit(User $user, array $answers, string $timezone): HealthReport
    {
        $userId = $user->id;
        Log::info('submitDaily: Request started', ['user_id' => $userId]);

        $dt = new \DateTime('now', new \DateTimeZone($timezone));
        $now = $dt->format('Y-m-d H:i:s');
        $reportDate = $dt->format('Y-m-d');

        // One daily report per user per day: refuse before saving anything.
        $existingReport = $this->reportFor($userId, $reportDate);

        if ($existingReport) {
            throw new DailyCheckInAlreadySubmitted($existingReport);
        }

        [$formattedQA, $answerRows] = $this->collectAnswers($userId, $user->gender, $answers, $now);

        // Determine gender-specific organ
        $genderOrgan = $user->gender === 'male' ? 'Prostate' : 'Uterus';

        $prevScores = $this->previousScores($user, $genderOrgan);

        // The profile as it is now: a retry uses this, not the later profile.
        $snapshot = $this->profileSnapshot($user, $reportDate);

        // Save the answers and the pending HealthReport together, so a
        // rejected submission leaves no answers behind.
        try {
            $healthReport = DB::transaction(function () use ($answerRows, $userId, $reportDate, $formattedQA, $prevScores, $genderOrgan, $snapshot) {
                foreach ($answerRows as $row) {
                    UserAnswer::create($row);
                }

                return HealthReport::create([
                    'user_id'     => $userId,
                    'report_date' => $reportDate,
                    'status'      => 'pending',
                    'job_params'  => json_encode([
                        'formattedQA' => $formattedQA,
                        'prevScores'  => $prevScores,
                        'genderOrgan' => $genderOrgan,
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

        return $healthReport;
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
     * Match the submitted ids to real questions and options.
     *
     * Returns the Q&A text for the AI and the rows to save as UserAnswers.
     * Answers are skipped when the question or option does not exist, is
     * switched off, or the question is meant for the other gender.
     *
     * @return array{0: string, 1: array<int, array<string, mixed>>}
     */
    private function collectAnswers(int $userId, string $gender, array $answers, string $now): array
    {
        $aiFormat = [];
        $answerRows = [];

        // Every submitted option id, whether a question sends one id or several.
        $questionIds = collect($answers)->pluck('question_id');
        $optionIds = collect($answers)
            ->flatMap(fn ($answer) => (array) ($answer['option_ids'] ?? []))
            ->unique()
            ->values();

        $questions = Question::whereIn('id', $questionIds)
            ->where('is_active', true)
            ->forGender($gender)
            ->get()->keyBy('id');
        $options = QuestionOption::whereIn('id', $optionIds)
            ->where('is_active', true)
            ->get()->keyBy('id');

        foreach ($answers as $answer) {
            $question = $questions[$answer['question_id']] ?? null;
            if (!$question) {
                continue;
            }

            $chosen = collect((array) ($answer['option_ids'] ?? []))
                ->map(fn ($id) => $options[$id] ?? null)
                ->filter(fn ($option) => $option && $option->question_id === $question->id);

            if ($chosen->isEmpty()) {
                continue;
            }

            $aiFormat[] = [
                'question_text' => $question->question_text_en,
                'answer_text' => $chosen->pluck('option_text_en')->implode(', '),
            ];

            // Saved together with the report: one row per ticked option.
            foreach ($chosen as $option) {
                $answerRows[] = [
                    'user_id' => $userId,
                    'question_id' => $question->id,
                    'option_id' => $option->id,
                    'answered_date' => $now,
                ];
            }
        }

        // Format Q&A for AI
        $formattedQA = "";
        foreach ($aiFormat as $index => $qa) {
            $formattedQA .= "Q" . ($index + 1) . ": {$qa['question_text']}\n";
            $formattedQA .= "Answer: {$qa['answer_text']}\n\n";
        }

        return [$formattedQA, $answerRows];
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
