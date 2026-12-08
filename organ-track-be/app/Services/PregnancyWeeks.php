<?php

namespace App\Services;

use Carbon\CarbonImmutable;

/**
 * Works out the current week of pregnancy from the newest source: the check-in's
 * "How many weeks?" answer (GATE-PREG-01B, plus the weeks since it was given) or the
 * health profile's due date (40 weeks minus the weeks left). Null when neither is
 * known or the result falls outside 0-42 weeks (an old answer from a past pregnancy).
 * Only meaningful when the user is pregnant now; callers check that first.
 */
final class PregnancyWeeks
{
    private const FULL_TERM_DAYS = 280;

    private const MAX_WEEKS = 42;

    /**
     * @param  array{date: string, value: mixed}|null  $gateWeeks  latest GATE-PREG-01B answer
     * @param  array<string, mixed>  $sections  health profile sections
     */
    public static function current(?array $gateWeeks, array $sections, ?string $profileSavedOn, string $today): ?int
    {
        $todayDate = CarbonImmutable::parse($today)->startOfDay();
        $candidates = [];

        if ($gateWeeks !== null && is_numeric($gateWeeks['value'] ?? null)) {
            $answeredOn = CarbonImmutable::parse($gateWeeks['date'])->startOfDay();
            $elapsedDays = max(0, (int) $answeredOn->diffInDays($todayDate, false));
            $candidates[] = [$answeredOn, (int) $gateWeeks['value'] + intdiv($elapsedDays, 7)];
        }

        $sexHealth = $sections['sex_health'] ?? [];
        $due = $sexHealth['due_date'] ?? null;
        if (($sexHealth['pregnant'] ?? null) === 'yes' && is_string($due)) {
            $daysLeft = (int) $todayDate->diffInDays(CarbonImmutable::parse($due)->startOfDay(), false);
            $savedOn = is_string($profileSavedOn) ? CarbonImmutable::parse($profileSavedOn)->startOfDay() : CarbonImmutable::createFromTimestamp(0);
            $candidates[] = [$savedOn, intdiv(self::FULL_TERM_DAYS - $daysLeft, 7)];
        }

        if ($candidates === []) {
            return null;
        }

        // Newest source wins; on the same day the check-in answer (listed first) is kept.
        usort($candidates, fn ($a, $b) => $b[0] <=> $a[0]);
        $weeks = $candidates[0][1];

        return $weeks >= 0 && $weeks <= self::MAX_WEEKS ? $weeks : null;
    }
}
