<?php

namespace App\Services;

use App\Models\Question;
use Illuminate\Support\Collection;

/**
 * One day's check-in: the warning-signs screen (always available, due or not)
 * and the habit and measure cards in the order they are asked.
 */
final class CheckInPlan
{
    /**
     * @param  Collection<int, Question>  $questions  options already filtered for this user
     */
    public function __construct(
        public readonly bool $sweepDue,
        public readonly Question $sweep,
        public readonly Collection $questions,
        public readonly bool $pregnant = false,
        /** @var Collection<int, \App\Models\OpenSign> serious signs to ask about today */
        public readonly Collection $signFollowUps = new Collection(),
        /** @var Collection<int, Question> conditional follow-up cards keyed to today's parents */
        public readonly Collection $followUpCards = new Collection(),
        /** @var array<string, mixed> non-sensitive profile/trend flags for inline client rules */
        public readonly array $context = [],
    ) {
    }
}
