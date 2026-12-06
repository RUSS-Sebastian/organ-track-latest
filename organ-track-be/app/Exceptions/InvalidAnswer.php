<?php

namespace App\Exceptions;

use RuntimeException;

/** A submitted answer that cannot be stored, e.g. a number outside the question's range. */
class InvalidAnswer extends RuntimeException
{
    public function __construct(public readonly int $questionId, string $message = 'Invalid answer')
    {
        parent::__construct($message);
    }
}
