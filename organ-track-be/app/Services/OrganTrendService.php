<?php

namespace App\Services;

use App\Models\OrganScoreHistory;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

/**
 * The score trend of one organ: the scores of the current week, month or
 * year, and of the period before it. Days are the user's own calendar days
 * (the same ones their daily report is dated with).
 */
class OrganTrendService
{
    public const RANGES = ['week', 'month', 'year'];

    /**
     * An IANA zone name such as "Asia/Yangon", or the server zone when the
     * name is missing or unknown. Old names that browsers still report
     * ("Asia/Rangoon", "Asia/Calcutta") are accepted too, so this does not
     * use timezone_identifiers_list(), which leaves them out.
     */
    public function resolveTimezone(?string $timezone): string
    {
        if (is_string($timezone) && $timezone !== '') {
            try {
                new \DateTimeZone($timezone);

                return $timezone;
            } catch (\Throwable) {
                // Unknown name: use the server zone below.
            }
        }

        return config('app.timezone');
    }

    /**
     * First and last day (Y-m-d, inclusive) of the current period and of the
     * period before it. Weeks run Monday to Sunday. The previous period is
     * counted back from the first day of the current one, so a 31st never
     * overflows into the wrong month.
     *
     * @return array{start: string, end: string, prevStart: string, prevEnd: string}|null
     *         null for an unknown range
     */
    public function periods(string $range, CarbonImmutable $today): ?array
    {
        $current = match ($range) {
            'week' => [$today->startOfWeek(CarbonInterface::MONDAY), $today->endOfWeek(CarbonInterface::SUNDAY)],
            'month' => [$today->startOfMonth(), $today->endOfMonth()],
            'year' => [$today->startOfYear(), $today->endOfYear()],
            default => null,
        };

        if ($current === null) {
            return null;
        }

        [$start, $end] = $current;

        $prevStart = match ($range) {
            'week' => $start->subWeek(),
            'month' => $start->subMonthNoOverflow(),
            'year' => $start->subYear(),
        };

        return [
            'start' => $start->toDateString(),
            'end' => $end->toDateString(),
            'prevStart' => $prevStart->toDateString(),
            'prevEnd' => $start->subDay()->toDateString(),
        ];
    }

    /**
     * Scores keyed by day, for the current and the previous period.
     *
     * @return array{current: array<string, int>, previous: array<string, int>}|null
     *         null for an unknown range
     */
    public function trend(int $userId, int $organId, string $range, string $timezone): ?array
    {
        $periods = $this->periods($range, now($timezone)->toImmutable()->startOfDay());

        if ($periods === null) {
            return null;
        }

        return [
            'current' => $this->scores($userId, $organId, $periods['start'], $periods['end']),
            'previous' => $this->scores($userId, $organId, $periods['prevStart'], $periods['prevEnd']),
        ];
    }

    /** @return array<string, int> */
    private function scores(int $userId, int $organId, string $from, string $to): array
    {
        return OrganScoreHistory::where('user_id', $userId)
            ->where('organ_id', $organId)
            ->whereBetween('report_date', [$from, $to])
            ->orderBy('report_date')
            ->pluck('score', 'report_date')
            ->toArray();
    }
}
