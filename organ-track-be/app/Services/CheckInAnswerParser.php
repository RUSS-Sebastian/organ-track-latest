<?php

namespace App\Services;

use App\Exceptions\InvalidAnswer;
use App\Models\Question;
use App\Models\QuestionOption;

/**
 * Checks the answers of a daily submission against the questions and options
 * in the database. Unknown questions and options are skipped, as before; a bad
 * number throws {@see InvalidAnswer}, so nothing is saved.
 *
 * An answer is one of: ticked option ids, a number `value`, or `status =
 * 'unknown'` ("Not sure"). "Not sure" is stored and told to the AI as missing
 * information, never as a normal or "none" answer.
 */
class CheckInAnswerParser
{
    public const NOT_SURE = 'Not sure (the user did not know)';

    /**
     * @param  array  $answers  [['question_id' => int, 'option_ids' => int|int[], 'value' => mixed, 'status' => ?string], ...]
     *
     * @throws InvalidAnswer
     */
    public function parse(array $answers, string $gender, int $userId, string $now): ParsedAnswers
    {
        $questions = Question::whereIn('id', collect($answers)->pluck('question_id'))
            ->where('is_active', true)
            ->forGender($gender)
            ->with(['options' => fn ($q) => $q->where('is_active', true)])
            ->get()->keyBy('id');

        $rows = [];
        $qa = [];
        $warnings = [];

        foreach ($answers as $answer) {
            $question = $questions[$answer['question_id']] ?? null;
            if (! $question) {
                continue;
            }

            // "Not sure" never hides a warning sign the user did tick on the same question.
            $ticked = $question->question_type === 'number' ? collect() : $this->chosenOptions($question, (array) ($answer['option_ids'] ?? []));
            if (($answer['status'] ?? null) === 'unknown' && ! $ticked->contains(fn ($option) => $option->warning_level)) {
                $rows[] = $this->row($userId, $question, $now, null, null, 'unknown');
                $qa[] = $this->pair($question, self::NOT_SURE);

                continue;
            }

            if ($question->question_type === 'number') {
                $value = $this->number($question, $answer['value'] ?? null);
                $unit = $question->config['number']['unit'] ?? '';
                $rows[] = $this->row($userId, $question, $now, null, $value, 'answered');
                $qa[] = $this->pair($question, trim("{$value} {$unit}"));

                continue;
            }

            $chosen = $ticked;
            if ($chosen->isEmpty()) {
                continue;
            }

            $qa[] = $this->pair($question, $chosen->pluck('option_text_en')->implode(', '));
            foreach ($chosen as $option) {
                $rows[] = $this->row($userId, $question, $now, $option->id, null, 'answered');
                if ($option->warning_level) {
                    $warnings[] = $this->warning($question, $option);
                }
            }
        }

        return new ParsedAnswers($rows, $qa, $this->sortWarnings($warnings));
    }

    /** @return \Illuminate\Support\Collection<int, QuestionOption> */
    private function chosenOptions(Question $question, array $optionIds)
    {
        $chosen = $question->options
            ->filter(fn ($option) => in_array($option->id, array_map('intval', $optionIds), true))
            ->values();

        // An exclusive option ("None of these") clears the others.
        $exclusive = $question->config['exclusive'] ?? [];
        $only = $chosen->first(fn ($option) => in_array($option->option_no, $exclusive, true));

        $chosen = $only ? collect([$only]) : $chosen;

        // Options the bank says "store nothing" (the private panel's "prefer not to answer") are not answers.
        $noStore = $question->config['no_store'] ?? [];

        return $chosen->reject(fn ($option) => in_array($option->option_no, $noStore, true))->values();
    }

    private function number(Question $question, mixed $raw): string
    {
        $text = match (true) {
            // Myanmar digits (၀-၉) are read as 0-9.
            is_string($raw) => strtr(trim($raw), ['၀' => '0', '၁' => '1', '၂' => '2', '၃' => '3', '၄' => '4', '၅' => '5', '၆' => '6', '၇' => '7', '၈' => '8', '၉' => '9']),
            is_int($raw) => (string) $raw,
            is_float($raw) && is_finite($raw) => rtrim(rtrim(sprintf('%.6F', $raw), '0'), '.'),
            default => '',
        };
        // Plain digits with an optional decimal part: no sign, no exponent, and short enough for the column.
        if (! preg_match('/^\d+(\.\d+)?$/', $text) || strlen($text) > 12) {
            throw new InvalidAnswer($question->id, 'The answer must be a number');
        }

        $value = (float) $text;
        $min = $question->config['number']['min'] ?? 0;
        $max = $question->config['number']['max'] ?? 1000000;
        if ($value < $min || $value > $max) {
            throw new InvalidAnswer($question->id, 'The number is outside the allowed range');
        }

        // "On how many days" takes whole numbers; sleep takes halves.
        $step = (float) ($question->config['number']['step'] ?? 0);
        if ($step > 0 && abs($value / $step - round($value / $step)) > 1e-9) {
            throw new InvalidAnswer($question->id, 'The number must be a multiple of '.$step);
        }

        return $text;
    }

    private function row(int $userId, Question $question, string $now, ?int $optionId, ?string $value, string $status): array
    {
        return [
            'user_id' => $userId,
            'question_id' => $question->id,
            'option_id' => $optionId,
            'answer_value' => $value,
            'answer_status' => $status,
            'answered_date' => $now,
        ];
    }

    private function pair(Question $question, string $answerText): array
    {
        return ['question_text' => $question->question_text_en, 'answer_text' => $answerText];
    }

    private function warning(Question $question, QuestionOption $option): array
    {
        $level = config("check_in.levels.{$option->warning_level}", []);

        return [
            'code' => $question->code,
            'option_no' => $option->option_no,
            'level' => $option->warning_level,
            'text_en' => $level['en'] ?? '',
            'text_mm' => $level['mm'] ?? '',
            'sign_en' => $option->option_text_en,
            'sign_mm' => $option->option_text_mm,
        ];
    }

    private function sortWarnings(array $warnings): array
    {
        $order = array_flip(config('check_in.level_order'));
        usort($warnings, fn ($a, $b) => [$order[$a['level']] ?? 99, $a['option_no']] <=> [$order[$b['level']] ?? 99, $b['option_no']]);

        return $warnings;
    }
}
