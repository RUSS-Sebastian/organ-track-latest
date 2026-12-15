<?php

namespace App\Services;

use App\Models\AiReport;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\User;
use App\Models\UserAnswer;
use App\Prompts\SymptomReportPrompt;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

/**
 * Creates one AI report per organ from a symptom questionnaire.
 */
class SymptomReportService
{
    // Symptom reports call the AI during the request, so the user waits.
    // Kept at Laravel's previous default HTTP timeout (30 s).
    public const AI_TIMEOUT = 30;

    private OpenSignService $openSigns;

    /** @var list<array<string, mixed>> */
    private array $lastWarnings = [];

    public function __construct(
        private OpenRouterClient $ai,
        private HealthProfileSummary $profileSummary,
        private HealthProfileService $profiles,
        ?OpenSignService $openSigns = null,
    ) {
        $this->openSigns = $openSigns ?? app(OpenSignService::class);
    }

    /** @return list<array<string, mixed>> */
    public function lastWarnings(): array
    {
        return $this->lastWarnings;
    }

    /**
     * Group the answers by organ, ask the AI about each organ and save a
     * report (with its answers) per organ.
     *
     * @param  array  $answers  [['question_id' => int, 'option_ids' => int|int[]], ...]
     * @return array<string, int>  report id per organ name
     */
    public function createReports(int $userId, array $answers, string $timezone): array
    {
        $this->lastWarnings = [];
        $dt = new \DateTime('now', $this->safeTimeZone($timezone));
        $now = $dt->format('Y-m-d H:i:s'); // same format as Laravel's now()
        $todayDate = $dt->format('Y-m-d');

        $organGroups = $this->groupByOrgan($answers);

        // Built fresh for this request and never stored (there is no retry here).
        ['summary' => $summary, 'removed' => $removedOrgans] = $this->profileContext($userId, $timezone);

        $results = [];
        $allWarnings = [];
        $user = User::find($userId);

        // Generate AI report per organ
        foreach ($organGroups as $organName => $qaPairs) {
            $formattedQA = "";
            $count = 1;
            $pairs = [];
            foreach ($qaPairs as $qa) {
                $formattedQA .= "Q{$count}: {$qa['question']}\n";
                $formattedQA .= "Answer: {$qa['answer']}\n\n";
                if ($qa['option_id'] !== null) {
                    $pairs[] = ['question_id' => $qa['question_id'], 'option_id' => $qa['option_id']];
                }
                $count++;
            }

            $allUnknown = $qaPairs !== [] && ! collect($qaPairs)->contains(
                fn ($qa) => $qa['answer_status'] !== 'unknown'
            );

            $redFlagWarnings = SymptomRedFlagRules::evaluate($pairs);

            if ($allUnknown) {
                $aiResult = [
                    'risk_level' => 'Unknown',
                    'possible_indicators' => [],
                    'immediate_recommendations' => [
                        'Not enough information was provided because all questions were marked "Not sure". Please re-check once you know your symptoms, or ask a doctor or clinic if you feel unwell.',
                    ],
                    'lifestyle_adjustments' => [],
                    'seek_medical_help_if' => [
                        'See a doctor or clinic promptly if you feel unwell, notice new or worsening symptoms, or are unsure whether your symptoms are serious.',
                    ],
                ];
            } else {
                // [] on failure, so the report is still saved (with deterministic warnings preserved).
                $aiResult = $this->ai->chatJson(
                    SymptomReportPrompt::build($organName, $formattedQA, $summary, in_array($organName, $removedOrgans, true)),
                    'Symptom report AI',
                    self::AI_TIMEOUT,
                ) ?? [];

                $aiResult = AiReportService::stripWaterAdvice($aiResult);
                $aiResult = SymptomRedFlagRules::applyRiskFloor($aiResult, $redFlagWarnings);
                if ($redFlagWarnings !== []) {
                    $aiResult['warnings'] = $redFlagWarnings;
                    array_push($allWarnings, ...$redFlagWarnings);
                }
            }

            // Save new AI report
            $report = AiReport::create([
                'user_id' => $userId,
                'answered_date' => $now,
                'organ_name' => $organName,
                'ai_response' => $aiResult,
                'created_at' => $now,
                'updated_at' => $now
            ]);
            Log::info('Created AI report', ['report_id' => $report->id, 'user_id' => $userId]);
            $reportId = $report->id;

            // Name the report after getting its ID
            $report->report_name = "Track - {$reportId}";
            $report->save();

            // Save UserAnswers using original IDs and link with report ID
            foreach ($qaPairs as $qa) {
                UserAnswer::create([
                    'user_id' => $userId,
                    'ai_report_id' => $reportId,
                    'question_id' => $qa['question_id'],
                    'option_id' => $qa['option_id'],
                    'answer_status' => $qa['answer_status'],
                    'answered_date' => $now,
                ]);
            }

            if ($user && $redFlagWarnings !== []) {
                $this->openSigns->openFromWarnings($user, $redFlagWarnings, $todayDate);
            }

            $results[$organName] = $reportId; // return latest report ID per organ
            Log::info('submitAndGenerateReport response', ['results' => $results]);
        }

        $this->lastWarnings = WarningFactory::sort($allWarnings);

        return $results;
    }

    /**
     * What the AI may be told about the user: the summary and the removed scored
     * organs, both only with consent. The profile is optional, so if it cannot be
     * read the check goes on without it. Log the class only, never the message.
     *
     * @return array{summary: ?string, removed: list<string>}
     */
    private function profileContext(int $userId, string $timezone): array
    {
        $none = ['summary' => null, 'removed' => []];

        try {
            $user = User::find($userId);
            $profile = $user ? $this->profiles->get($user) : null;
            if ($user === null || $profile === null || ! $profile->consent) {
                return $none;
            }

            return [
                'summary' => $this->profileSummary->build($user, Carbon::now($this->safeTimeZone($timezone))),
                'removed' => $this->profiles->removedScoredOrgans($profile, (string) $user->gender),
            ];
        } catch (\Throwable $e) {
            Log::warning('symptom report: profile skipped', [
                'user_id' => $userId,
                'error' => get_class($e),
            ]);

            return $none;
        }
    }

    /**
     * @return array<string, array<int, array{question_id: int, option_id: ?int, answer_status: string, question: string, answer: string}>>
     */
    private function groupByOrgan(array $answers): array
    {
        $organGroups = [];

        // Collect question & option IDs
        $questionIds = collect($answers)->pluck('question_id');
        $optionIds = collect($answers)->pluck('option_ids')->filter()->flatten()->all();

        $questions = Question::with('organ')->whereIn('id', $questionIds)->get()->keyBy('id');
        $options = QuestionOption::whereIn('id', $optionIds)->get()->keyBy('id');

        foreach ($answers as $answer) {
            $question = $questions[$answer['question_id']] ?? null;
            if (! $question) {
                continue;
            }
            $organName = $question->organ?->name ?? 'General';

            if (($answer['status'] ?? null) === 'unknown') {
                $organGroups[$organName][] = [
                    'question_id' => $question->id,
                    'option_id' => null,
                    'answer_status' => 'unknown',
                    'question' => $question->question_text_en,
                    'answer' => 'Not sure',
                ];

                continue;
            }

            $pickedIds = array_values(array_unique((array) ($answer['option_ids'] ?? [])));
            foreach ($pickedIds as $optionId) {
                $option = $options[$optionId] ?? null;
                if ($option) {
                    $organGroups[$organName][] = [
                        'question_id' => $question->id,
                        'option_id' => $option->id,
                        'answer_status' => 'answered',
                        'question' => $question->question_text_en,
                        'answer' => $option->option_text_en,
                    ];
                }
            }
        }

        return $organGroups;
    }

    private function safeTimeZone(string $timezone): \DateTimeZone
    {
        try {
            return new \DateTimeZone($timezone);
        } catch (\Throwable) {
            return new \DateTimeZone((string) config('app.timezone', 'UTC'));
        }
    }
}
