<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\DailyCheckInAlreadySubmitted;
use App\Exceptions\InvalidAnswer;
use App\Http\Controllers\Controller;
use App\Http\Requests\SubmitAnswersRequest;
use App\Http\Resources\AiReportResource;
use App\Http\Resources\HealthReportStatusResource;
use App\Jobs\GenerateDailyHealthReportJob;
use App\Models\AiReport;
use App\Models\HealthReport;
use App\Models\Question;
use App\Models\UserAnswer;
use App\Services\DailyCheckInService;
use App\Services\SymptomReportService;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AnswerController extends Controller
{
    /**
     * Save the daily check-in and start generating its report in the background.
     */
    public function submitDaily(SubmitAnswersRequest $request, DailyCheckInService $checkIn)
    {
        try {
            $submission = $checkIn->submit(
                $request->user(),
                $request->input('answers'),
                $this->resolvedTimezone($request),
                is_string($request->input('today')) ? $request->input('today') : null,
                $request->input('follow_ups', []),
            );
        } catch (DailyCheckInAlreadySubmitted $e) {
            return $this->dailyAlreadySubmitted($e->report);
        } catch (InvalidAnswer $e) {
            return response()->json([
                'message'     => $e->getMessage(),
                'code'        => 'invalid_answer',
                'question_id' => $e->questionId,
            ], 422);
        }

        return response()->json([
            'message'           => 'Report generation started',
            'health_report_id'  => $submission->report->id,
            'status'            => 'processing',
            'warnings'          => $submission->warnings,
            'today_effects'     => $submission->todayEffects,
        ]);
    }

    /**
     * Revise today's already-submitted daily check-in and re-queue its report.
     */
    public function updateDaily(SubmitAnswersRequest $request, DailyCheckInService $checkIn)
    {
        try {
            $submission = $checkIn->revise(
                $request->user(),
                $request->input('answers'),
                $this->resolvedTimezone($request),
                is_string($request->input('today')) ? $request->input('today') : null,
                $request->input('follow_ups', []),
            );
        } catch (ModelNotFoundException $e) {
            return response()->json(['message' => 'No daily check-in found for this date to edit'], 404);
        } catch (InvalidAnswer $e) {
            return response()->json([
                'message'     => $e->getMessage(),
                'code'        => 'invalid_answer',
                'question_id' => $e->questionId,
            ], 422);
        }

        return response()->json([
            'message'           => 'Daily check-in updated',
            'health_report_id'  => $submission->report->id,
            'status'            => 'processing',
            'warnings'          => $submission->warnings,
            'today_effects'     => $submission->todayEffects,
            'revised'           => true,
        ]);
    }

    /**
     * 409 response for a second daily check-in on the same date.
     * Includes the existing report so the client can show its progress.
     */
    private function dailyAlreadySubmitted(?HealthReport $report)
    {
        return response()->json([
            'message'          => 'Daily check-in already submitted for this date',
            'code'             => 'already_submitted',
            'health_report_id' => $report?->id,
            'status'           => $report?->status,
        ], 409);
    }

    /**
     * Get report generation status.
     */
    public function reportStatus($id)
    {
        $report = HealthReport::where('user_id', Auth::id())->findOrFail($id);

        return new HealthReportStatusResource($report);
    }

    /**
     * Retry a failed report.
     */
    public function retryReport($id)
    {
        $report = HealthReport::where('user_id', Auth::id())->findOrFail($id);

        if ($report->status !== 'failed') {
            return response()->json(['message' => 'Report is not in a failed state'], 400);
        }

        $params = json_decode((string) $report->job_params, true);

        if (! is_array($params)) {
            return response()->json(['message' => 'Missing job parameters for retry'], 500);
        }

        // Reset status and re-dispatch
        $report->update(['status' => 'pending']);

        GenerateDailyHealthReportJob::dispatch(
            $report->id,
            $params['formattedQA'] ?? null,
            $params['prevScores'] ?? [],
            $params['genderOrgan'] ?? null,
        );

        return response()->json(['message' => 'Retry dispatched', 'status' => 'pending']);
    }

    /**
     * Save a symptom questionnaire and create one AI report per organ.
     */
    public function submitAndGenerateReport(SubmitAnswersRequest $request, SymptomReportService $symptomReports)
    {
        $results = $symptomReports->createReports(
            Auth::id(),
            $request->input('answers'),
            $this->resolvedTimezone($request), // default if not sent
        );

        return response()->json([
            'report_ids' => $results,
            'warnings'   => $symptomReports->lastWarnings(),
        ]);
    }

    public function getReportById($reportId)
    {
        // Find AI report for this user
        $report = AiReport::where('id', $reportId)
                        ->where('user_id', Auth::id())
                        ->first();

        if (!$report) {
            return response()->json(['message' => 'Report not found'], 404);
        }

        return new AiReportResource($report);
    }

    public function check(Request $request)
    {
        $userId = Auth::id(); // get currently logged-in user
        $today = $request->query('today'); // YYYY-MM-DD from user device


        // Active Daily questions that apply to this user's gender
        $applicableIds = Question::where('category_type', 'Daily')
            ->whereNull('code') // legacy questions; the coded check-in is judged by its report
            ->where('is_active', true) // tinyint 1
            ->forGender($request->user()->gender)
            ->pluck('id');
        $totalDailyQuestions = $applicableIds->count();

        // Count of today's answers by this user to those questions
        $todayAnswersCount = UserAnswer::where('user_id', $userId)
            ->whereNull('ai_report_id') // only Daily questions
            ->whereIn('question_id', $applicableIds)
            ->whereDate('answered_date', $today)
            ->count();

        // Today's report already exists (e.g. the user changed gender after
        // submitting): the day is done, a second submit would only get a 409.
        $hasReportToday = HealthReport::where('user_id', $userId)
            ->where('report_date', $today)
            ->exists();

        $answeredToday = $hasReportToday || ($totalDailyQuestions > 0 && $todayAnswersCount >= $totalDailyQuestions);

        return response()->json([
            'answered_today' => $answeredToday,
            'total_daily_questions' => $totalDailyQuestions,
            'today_answers_count' => $todayAnswersCount
        ]);
    }

    private function resolvedTimezone(Request $request): string
    {
        $tz = $request->input('timezone');

        return is_string($tz) && $tz !== '' ? $tz : (string) config('app.timezone', 'UTC');
    }
}
