<?php

namespace App\Services;

use App\Models\HealthReport;

/** A saved daily check-in: its report and the warning levels the answers triggered. */
final class CheckInSubmission
{
    public function __construct(
        public readonly HealthReport $report,
        public readonly array $warnings,
        public readonly array $todayEffects = [],
    ) {
    }
}
