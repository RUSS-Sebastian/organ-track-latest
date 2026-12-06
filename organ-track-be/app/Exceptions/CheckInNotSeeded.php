<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use RuntimeException;

/**
 * The check-in question bank is missing from the database (the seeder has not been run).
 * The log gets the fix; the user gets a plain 503.
 */
class CheckInNotSeeded extends RuntimeException
{
    public function __construct(string $code)
    {
        parent::__construct("The check-in question {$code} is not seeded or is switched off. Run: php artisan db:seed --class=CheckInQuestionSeeder");
    }

    public function render(): JsonResponse
    {
        return response()->json(['message' => 'The daily check-in is not ready yet. Please try again later.'], 503);
    }
}
