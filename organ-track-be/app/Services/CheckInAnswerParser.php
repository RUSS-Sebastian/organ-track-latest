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
        $chosenNos = [];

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

            if (! empty($question->config['items'])) {
                $this->parseScoredItems($question, $answer['items'] ?? null, $userId, $now, $rows, $qa);

                continue;
            }

            if ($question->question_type === 'number' && ! empty($question->config['number']['rows'])) {
                $this->parseNumberRows($question, $answer['rows'] ?? null, $userId, $now, $rows, $qa);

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
                if ($question->code) {
                    $chosenNos[$question->code][] = $option->option_no;
                }
                $rows[] = $this->row($userId, $question, $now, $option->id, null, 'answered');
                if ($option->warning_level) {
                    $warnings[] = WarningFactory::make($question->code, $option);
                }
            }
        }

        return new ParsedAnswers($rows, $qa, WarningFactory::sort($warnings), $chosenNos);
    }

    /**
     * Parses a multi-item scored card (e.g. PHQ-2 / GAD-2: `items: [{item_no, option_id}]`).
     *
     * @throws InvalidAnswer
     */
    private function parseScoredItems(Question $question, mixed $submittedItems, int $userId, string $now, array &$rows, array &$qa): void
    {
        if (! is_array($submittedItems) || $submittedItems === []) {
            throw new InvalidAnswer($question->id, 'Please answer every item');
        }

        $configured = collect($question->config['items'] ?? [])->keyBy('item_no');
        $optionsById = $question->options->keyBy('id');
        $picked = [];

        foreach ($submittedItems as $entry) {
            if (! is_array($entry)) {
                throw new InvalidAnswer($question->id, 'Invalid item answer');
            }
            $itemNo = isset($entry['item_no']) ? (int) $entry['item_no'] : 0;
            $option = $optionsById->get(isset($entry['option_id']) ? (int) $entry['option_id'] : 0);
            if (! $configured->has($itemNo) || ! $option) {
                throw new InvalidAnswer($question->id, 'Invalid item option');
            }
            $picked[$itemNo] = $option;
        }

        if (count($picked) !== $configured->count()) {
            throw new InvalidAnswer($question->id, 'Please answer every item');
        }

        ksort($picked);
        $parts = [];
        $score = 0;
        foreach ($picked as $itemNo => $option) {
            $rows[] = $this->row($userId, $question, $now, $option->id, (string) $itemNo, 'answered');
            $score += max(0, ((int) $option->option_no) - 1);
            $label = $configured[$itemNo]['text_en'] ?? "Item {$itemNo}";
            $parts[] = "{$itemNo}. {$label}: {$option->option_text_en}";
        }

        $maxScore = $configured->count() * 3;
        $qa[] = $this->pair($question, implode('; ', $parts)." (score: {$score}/{$maxScore})");
    }

    /**
     * Parses a multi-row number question (`rows: [{option_id, value}]`), saving one row per valid option.
     *
     * @throws InvalidAnswer
     */
    private function parseNumberRows(Question $question, mixed $submittedRows, int $userId, string $now, array &$rows, array &$qa): void
    {
        if (! is_array($submittedRows) || $submittedRows === []) {
            throw new InvalidAnswer($question->id, 'The answer must be a number');
        }

        $optionsById = $question->options->keyBy('id');
        $numberConfig = $question->config['number'] ?? [];
        $unit = $numberConfig['unit'] ?? '';
        $perOption = $numberConfig['per_option'] ?? [];
        $valuesByOption = [];

        foreach ($submittedRows as $item) {
            if (! is_array($item)) {
                throw new InvalidAnswer($question->id, 'The answer must be a number');
            }
            $optionId = isset($item['option_id']) ? (int) $item['option_id'] : 0;
            $option = $optionsById->get($optionId);
            if (! $option) {
                continue;
            }
            $bounds = $perOption["opt_{$option->option_no}"] ?? $perOption[(string) $option->option_no] ?? [];
            $raw = $item['value'] ?? null;
            if (! empty($bounds['optional']) && ($raw === null || (is_string($raw) && trim($raw) === ''))) {
                continue;
            }
            $valuesByOption[$option->id] = [
                'option' => $option,
                'value' => $this->number($question, $raw, $bounds),
            ];
        }

        if ($perOption !== []) {
            foreach ($optionsById as $option) {
                $bounds = $perOption["opt_{$option->option_no}"] ?? $perOption[(string) $option->option_no] ?? [];
                if (empty($bounds['optional']) && ! isset($valuesByOption[$option->id])) {
                    throw new InvalidAnswer($question->id, 'Please enter the required values');
                }
            }
        }

        $byNo = [];
        foreach ($valuesByOption as ['option' => $option, 'value' => $value]) {
            $byNo[$option->option_no] = $value;
        }

        if (! empty($numberConfig['pair'])) {
            $this->validateBpPairs($question, $byNo);
        }

        $parts = [];
        foreach ($valuesByOption as ['option' => $option, 'value' => $value]) {
            $rows[] = $this->row($userId, $question, $now, $option->id, $value, 'answered');
            if ((float) $value > 0) {
                $parts[] = trim("{$option->option_text_en}: {$value} {$unit}");
            }
        }

        if ($valuesByOption !== []) {
            $summary = ! empty($numberConfig['pair'])
                ? $this->formatBpPairSummary($byNo, $unit)
                : ($parts === [] ? trim("0 {$unit} (none)") : implode(', ', $parts));
            $qa[] = $this->pair($question, $summary);
        }
    }

    /** @throws InvalidAnswer */
    private function validateBpPairs(Question $question, array $byNo): void
    {
        if (! isset($byNo[1], $byNo[2]) || (float) $byNo[2] >= (float) $byNo[1]) {
            throw new InvalidAnswer($question->id, 'Top blood pressure must be higher than bottom blood pressure');
        }
        $has2Top = isset($byNo[3]);
        $has2Bot = isset($byNo[4]);
        if ($has2Top !== $has2Bot || ($has2Top && (float) $byNo[4] >= (float) $byNo[3])) {
            throw new InvalidAnswer($question->id, 'Second reading must have both top and bottom numbers with top higher than bottom');
        }
    }

    private function formatBpPairSummary(array $byNo, string $unit): string
    {
        $parts = [trim("Reading 1: {$byNo[1]}/{$byNo[2]} {$unit}")];
        if (isset($byNo[3], $byNo[4])) {
            $parts[] = trim("Reading 2: {$byNo[3]}/{$byNo[4]} {$unit}");
        }

        return implode(', ', $parts);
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

        if ($only) {
            // "None of these" never hides a ticked option that carries a warning (only a crafted request sends both).
            $others = $chosen->reject(fn ($option) => in_array($option->option_no, $exclusive, true));
            $chosen = $others->contains(fn ($option) => $option->warning_level) ? $others->values() : collect([$only]);
        }

        // Options the bank says "store nothing" (the private panel's "prefer not to answer") are not answers.
        $noStore = $question->config['no_store'] ?? [];

        return $chosen->reject(fn ($option) => in_array($option->option_no, $noStore, true))->values();
    }

    private function number(Question $question, mixed $raw, array $bounds = []): string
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
        $min = $bounds['min'] ?? $question->config['number']['min'] ?? 0;
        $max = $bounds['max'] ?? $question->config['number']['max'] ?? 1000000;
        if ($value < $min || $value > $max) {
            throw new InvalidAnswer($question->id, 'The number is outside the allowed range');
        }

        // "On how many days" takes whole numbers; sleep takes halves.
        $step = (float) ($bounds['step'] ?? $question->config['number']['step'] ?? 0);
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
}
