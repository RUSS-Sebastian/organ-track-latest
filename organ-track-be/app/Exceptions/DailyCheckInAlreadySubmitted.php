<?php

namespace App\Exceptions;

use App\Models\HealthReport;
use RuntimeException;

/**
 * The user already has a daily report for this date. Carries that report so
 * the client can show its progress.
 */
class DailyCheckInAlreadySubmitted extends RuntimeException
{
    public function __construct(public readonly ?HealthReport $report = null)
    {
        parent::__construct('Daily check-in already submitted for this date');
    }
}
