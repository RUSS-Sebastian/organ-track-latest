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

    private const MAX_GATE_DAYS = 294;

    /**
     * Decide whether a user is pregnant now by comparing the latest GATE-PREG-01
     * check-in answer against the health profile's sex_health section (newest wins;
     * GATE-PREG-01 = Yes expires automatically after 42 weeks / 294 days).
     *
     * @param  array{date: string, options: list<int>}|null  $gateAnswer
     * @param  array<string, mixed>  $sections
     */
    public static function isPregnant(?array $gateAnswer, array $sections, ?string $profileSavedOn, string $today): bool
    {
        $todayDate = CarbonImmutable::parse($today)->startOfDay();
        $sexHealth = $sections['sex_health'] ?? [];

        $gateDate = is_string($gateAnswer['date'] ?? null)
            ? CarbonImmutable::parse(substr($gateAnswer['date'], 0, 10))->startOfDay()
            : null;
        $gateOpts = array_map('intval', $gateAnswer['options'] ?? []);
        $hasGateYesNo = array_intersect([1, 2], $gateOpts) !== [];

        // Ignore an old "Yes" from a past pregnancy (>42 weeks ago).
        if ($hasGateYesNo && $gateDate !== null && in_array(1, $gateOpts, true)) {
            $elapsed = (int) $gateDate->diffInDays($todayDate, false);
            if ($elapsed > self::MAX_GATE_DAYS) {
                $hasGateYesNo = false;
            }
        }

        $profileValue = $sexHealth['pregnant'] ?? null;
        $due = $sexHealth['due_date'] ?? null;
        $hasProfileExplicit = in_array($profileValue, ['yes', 'no'], true);
        $profileDate = is_string($profileSavedOn)
            ? CarbonImmutable::parse(substr($profileSavedOn, 0, 10))->startOfDay()
            : null;
        $profileInDate = false;
        if ($profileValue === 'yes') {
            $profileInDate = is_string($due)
                ? $due >= $todayDate->toDateString()
                : ($profileDate === null || (int) $profileDate->diffInDays($todayDate, false) <= self::MAX_GATE_DAYS);
        }

        if ($hasProfileExplicit && $profileDate !== null && (! $hasGateYesNo || $profileDate->gt($gateDate))) {
            return $profileInDate;
        }

        if ($hasGateYesNo) {
            return in_array(1, $gateOpts, true);
        }

        return $profileInDate;
    }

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
