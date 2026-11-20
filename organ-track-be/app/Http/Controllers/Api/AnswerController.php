<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserAnswer;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\AiReport;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\OrganScoreHistory;
use App\Http\Controllers\OrganScoreController;
use App\Jobs\GenerateDailyHealthReportJob;
use App\Prompts\SymptomReportPrompt;
use App\Services\OpenRouterClient;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;


class AnswerController extends Controller
{
    // Symptom reports call the AI during the request, so the user waits.
    // Kept at Laravel's previous default HTTP timeout (30 s).
    private const SYMPTOM_AI_TIMEOUT = 30;

    

    public function submitDaily(Request $request)
    {
        Log::info('submitDaily: Request started', ['user_id' => Auth::id()]);

        $userId = Auth::id();
        $answers = $request->answers;

        $userTimezone = $request->input('timezone', config('app.timezone'));
        $dt = new \DateTime('now', new \DateTimeZone($userTimezone));
        $now = $dt->format('Y-m-d H:i:s');
        $reportDate = $dt->format('Y-m-d');

        $organMap = [
            'Heart' => 1, 'Brain' => 2, 'Lungs' => 3, 'Liver' => 4,
            'Kidney' => 5, 'Stomach' => 6, 'Muscles' => 7, 'Intestine' => 8,
            'Gall Bladder' => 9, 'Pancreas' => 10, 'Skin' => 11, 'Bladder' => 12,
            'Blood Vessels' => 13, 'Bone' => 14, 'Prostate' => 15, 'Uterus' => 16,
        ];

        if (empty($answers)) {
            Log::warning('submitDaily: No answers provided', ['user_id' => $userId]);
            return response()->json(['message' => 'No answers provided'], 400);
        }

        // One daily report per user per day: refuse before saving anything.
        $existingReport = HealthReport::where('user_id', $userId)
            ->where('report_date', $reportDate)
            ->first();

        if ($existingReport) {
            return $this->dailyAlreadySubmitted($existingReport);
        }

        $aiFormat = [];
        $answerRows = [];

        // Collect IDs
        $questionIds = collect($answers)->pluck('question_id');
        $optionIds = collect($answers)->pluck('option_ids');

        $questions = Question::whereIn('id', $questionIds)->get()->keyBy('id');
        $options = QuestionOption::whereIn('id', $optionIds)->get()->keyBy('id');

        foreach ($answers as $answer) {
            $question = $questions[$answer['question_id']] ?? null;
            $optionId = is_array($answer['option_ids']) ? $answer['option_ids'][0] : $answer['option_ids'];
            $option = $options[$optionId] ?? null;

            if ($question && $option) {
                $aiFormat[] = [
                    'question_text' => $question->question_text_en,
                    'answer_text' => $option->option_text_en
                ];

                // Saved together with the report below.
                $answerRows[] = [
                    'user_id' => $userId,
                    'question_id' => $question->id,
                    'option_id' => $option->id,
                    'answered_date' => $now
                ];
            }
        }

        // Format Q&A for AI
        $formattedQA = "";
        foreach ($aiFormat as $index => $qa) {
            $formattedQA .= "Q" . ($index + 1) . ": {$qa['question_text']}\n";
            $formattedQA .= "Answer: {$qa['answer_text']}\n\n";
        }

        // Determine gender-specific organ
        $user = Auth::user();
        $genderOrgan = $user->gender === 'male' ? 'Prostate' : 'Uterus';

        // Get previous scores
        try {
            $organScoresController = app(OrganScoreController::class);
            $scoresData = $organScoresController->getLatestOrganScores()->getData(true);
            $prevScores = $scoresData['scores'] ?? [];
        } catch (\Exception $e) {
            Log::error('submitDaily: Failed to fetch previous organ scores', [
                'user_id' => $userId,
                'error' => $e->getMessage()
            ]);
            $prevScores = [];
        }

        if (!isset($prevScores[$genderOrgan])) {
            $prevScores[$genderOrgan] = 75;
        }

        // ----- NEW ASYNCHRONOUS FLOW -----
        // Save the answers and the pending HealthReport together, so a
        // rejected submission leaves no answers behind.
        try {
            $healthReport = DB::transaction(function () use ($answerRows, $userId, $reportDate, $formattedQA, $prevScores, $genderOrgan, $organMap) {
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
                        'organMap'    => $organMap,
                    ]),
                ]);
            });
        } catch (UniqueConstraintViolationException $e) {
            // Two submissions raced past the check above; the other one won.
            $existingReport = HealthReport::where('user_id', $userId)
                ->where('report_date', $reportDate)
                ->first();

            return $this->dailyAlreadySubmitted($existingReport);
        }

        // Dispatch job (after the transaction has committed)
        GenerateDailyHealthReportJob::dispatch(
            $healthReport->id,
            $formattedQA,
            $prevScores,
            $genderOrgan,
            $organMap
        );

        Log::info('submitDaily: Job dispatched', ['health_report_id' => $healthReport->id]);

        return response()->json([
            'message'           => 'Report generation started',
            'health_report_id'  => $healthReport->id,
            'status'            => 'processing',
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

        $response = [
            'health_report_id' => $report->id,
            'status'           => $report->status,
        ];

        if ($report->status === 'completed') {
            // Optionally include organ data
            $response['organs'] = $report->organs()->with('organ')->get();
        }

        return response()->json($response);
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

        $params = json_decode($report->job_params, true);

        if (!$params) {
            return response()->json(['message' => 'Missing job parameters for retry'], 500);
        }

        // Reset status and re-dispatch
        $report->update(['status' => 'pending']);

        GenerateDailyHealthReportJob::dispatch(
            $report->id,
            $params['formattedQA'],
            $params['prevScores'],
            $params['genderOrgan'],
            $params['organMap']
        );

        return response()->json(['message' => 'Retry dispatched', 'status' => 'pending']);
    }





    public function submitAndGenerateReport(Request $request)
    {
        $userId = Auth::id();
        $answers = $request->answers;

        $userTimezone = $request->input('timezone', config('app.timezone')); // default if not sent
        $dt = new \DateTime('now', new \DateTimeZone($userTimezone));
        $now = $dt->format('Y-m-d H:i:s'); // same format as Laravel's now()

        if (empty($answers)) {
            return response()->json(['message' => 'No answers provided'], 400);
        }

        $aiFormat = [];
        $organGroups = [];

        // Collect question & option IDs
        $questionIds = collect($answers)->pluck('question_id');
        $optionIds = collect($answers)->pluck('option_ids');

        $questions = Question::with('organ')->whereIn('id', $questionIds)->get()->keyBy('id');
        $options = QuestionOption::whereIn('id', $optionIds)->get()->keyBy('id');

        // Save answers and group by organ
        foreach ($answers as $answer) {
            $question = $questions[$answer['question_id']] ?? null;
            $optionId = is_array($answer['option_ids']) ? $answer['option_ids'][0] : $answer['option_ids'];
            $option = $options[$optionId] ?? null;

            if ($question && $option) {


                $organName = $question->organ?->name ?? 'General';

                $aiFormat[] = [
                    'question_text' => $question->question_text_en,
                    'option_text' => $option->option_text_en,
                    'organ' => $organName
                ];

                $organGroups[$organName][] = [
                    'question' => $question->question_text_en,
                    'answer' => $option->option_text_en
                ];
            }
        }

        $results = [];

        // Generate AI report per organ
        foreach ($organGroups as $organName => $qaPairs) {
            $formattedQA = "";
            $count = 1;
            foreach ($qaPairs as $qa) {
                $formattedQA .= "Q{$count}: {$qa['question']}\n";
                $formattedQA .= "Answer: {$qa['answer']}\n\n";
                $count++;
            }

            // [] on failure, so the report is still saved (shown as "Unknown").
            $aiResult = app(OpenRouterClient::class)->chatJson(
                SymptomReportPrompt::build($organName, $formattedQA),
                'Symptom report AI',
                self::SYMPTOM_AI_TIMEOUT,
            ) ?? [];

            // Save new AI report
            $report = AiReport::create([
                'user_id' => $userId,
                'answered_date' => $now,
                'organ_name' => $organName,
                'ai_response' => $aiResult,
                'created_at' => $now,
                'updated_at' =>$now
            ]);
            Log::info('Created AI report', ['report_id' => $report->id, 'user_id' => $userId]);
            $reportId = $report->id; // use directly

            // ✅ Update the report_name after getting the ID
            $report->report_name = "Track - {$reportId}";
            $report->save();

            // 5️⃣ Save UserAnswers using original IDs and link with report ID
            foreach ($answers as $answer) {
                $question = Question::find($answer['question_id']);
                $optionId = is_array($answer['option_ids']) ? $answer['option_ids'][0] : $answer['option_ids'];
                $option = QuestionOption::find($optionId);

                if ($question && $option) {
                    UserAnswer::create([
                        'user_id' => $userId,
                        'ai_report_id' => $reportId,
                        'question_id' => $question->id,
                        'option_id' => $option->id,
                        'answered_date' => $now,
                    ]);
                }
            }

            $results[$organName] = $reportId; // return latest report ID per organ
            Log::info('submitAndGenerateReport response', ['results' => $results]);
        }

        return response()->json([
            'report_ids' => $results
        ]);
    }



    public function getReportById($reportId)
    {
        $userId = Auth::id();

        // Find AI report for this user
        $report = AiReport::where('id', $reportId)
                        ->where('user_id', $userId)
                        ->first();

        if (!$report) {
            return response()->json(['message' => 'Report not found'], 404);
        }

        // Return structured JSON for frontend
        return response()->json([
            'title' => $report->report_name,
            'date' => $report->answered_date,
            'riskLevel' => $report->ai_response['risk_level'] ?? 'Unknown',
            'indicators' => $report->ai_response['possible_indicators'] ?? [],
            'immediateRecommendations' => $report->ai_response['immediate_recommendations'] ?? [],
            'lifestyleAdjustments' => $report->ai_response['lifestyle_adjustments'] ?? [],
            'seekMedical' => $report->ai_response['seek_medical_help_if'] ?? [],
        ]);
    }

    public function check(Request $request)
    {
        $userId = Auth::id(); // get currently logged-in user
        $today = $request->query('today'); // YYYY-MM-DD from user device


        // Count of active Daily questions
        $totalDailyQuestions = Question::where('category_type', 'Daily')
            ->where('is_active', true) // tinyint 1
            ->count();

        // Count of today's answers by this user for Daily questions
        $todayAnswersCount = UserAnswer::where('user_id', $userId)
            ->whereNull('ai_report_id') // only Daily questions
            ->whereDate('answered_date', $today)
            ->count();

        $answeredToday = $todayAnswersCount >= $totalDailyQuestions;

        return response()->json([
            'answered_today' => $answeredToday,
            'total_daily_questions' => $totalDailyQuestions,
            'today_answers_count' => $todayAnswersCount
        ]);
    }
}