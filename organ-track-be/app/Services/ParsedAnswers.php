<?php

namespace App\Services;

/**
 * The checked answers of one submission.
 *
 * @property list<array<string, mixed>> $rows      to save as UserAnswer rows
 * @property list<array{question_text: string, answer_text: string}> $qa  what the AI is told
 * @property list<array<string, mixed>> $warnings  level-bearing options ticked, most urgent first
 */
final class ParsedAnswers
{
    public function __construct(
        public readonly array $rows,
        public readonly array $qa,
        public readonly array $warnings,
        /** @var array<string, list<int>> question code => option numbers ticked */
        public readonly array $chosen = [],
    ) {
    }

    /** The "Q1: ... Answer: ..." text sent to the AI. */
    public function formattedQA(): string
    {
        $text = '';
        foreach ($this->qa as $index => $pair) {
            $text .= 'Q'.($index + 1).": {$pair['question_text']}\n";
            $text .= "Answer: {$pair['answer_text']}\n\n";
        }

        return $text;
    }
}
