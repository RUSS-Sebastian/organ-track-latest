<?php

namespace App\Services;

use App\Models\HealthProfile;
use App\Models\HealthReport;
use App\Models\User;
use App\Support\HealthProfileSchema;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Reads and changes a user's optional health profile.
 *
 * Nothing here logs: profile values must never reach a log line.
 */
class HealthProfileService
{
    /** Days after the last update (or dismissal) before a review is suggested. */
    private const REVIEW_AFTER_DAYS = 90;

    /** Gestation in weeks used to work out the expected due date. */
    private const FULL_TERM_WEEKS = 40;

    /** Weeks after which a pregnancy saved without weeks (so without a due date) is treated as over. */
    private const EXPIRE_UNDATED_PREGNANCY_WEEKS = 42;

    public function get(User $user): ?HealthProfile
    {
        return HealthProfile::where('user_id', $user->id)->first();
    }

    /** Replace one section with the (already validated) data and stamp today's date. */
    public function saveSection(User $user, string $section, array $data, Carbon $today): HealthProfile
    {
        $profile = $this->getOrCreate($user);

        $sections = $profile->sections ?? [];

        if ($section === 'sex_health') {
            $data = $this->withDueDate($data, $sections['sex_health'] ?? [], $today);
        }

        $sections[$section] = $data;

        $dates = $profile->section_dates ?? [];
        $dates[$section] = $today->toDateString();

        $profile->sections = $sections;
        $profile->section_dates = $dates;
        $profile->save();

        return $profile;
    }

    /** Turn the "use my health profile for advice" switch on or off. Off wipes the report snapshots. */
    public function setConsent(User $user, bool $consent): HealthProfile
    {
        $profile = $this->getOrCreate($user);

        if ($consent) {
            if (! $profile->consent) {
                $profile->consent_at = now();
            }
            $profile->consent = true;
            $profile->save();

            return $profile;
        }

        DB::transaction(function () use ($profile, $user) {
            $profile->consent = false;
            $profile->consent_at = null;
            $profile->save();

            $this->stripSummaries($user);
        });

        return $profile;
    }

    /** Delete the profile and the profile snapshots saved on the user's past reports. */
    public function clear(User $user): void
    {
        DB::transaction(function () use ($user) {
            HealthProfile::where('user_id', $user->id)->delete();
            $this->wipeSnapshots($user);
        });
    }

    public function dismissReminder(User $user, Carbon $now): void
    {
        $profile = $this->getOrCreate($user);
        $profile->reminder_dismissed_at = $now;
        $profile->save();
    }

    /**
     * Which reminder the app should show: "start", "review", "pregnancy" or null.
     */
    public function reminderFor(?HealthProfile $profile, Carbon $today): ?string
    {
        if ($profile === null) {
            return 'start';
        }

        $today = $today->copy()->startOfDay();

        // A pregnancy past its due date always asks for an update, even if dismissed.
        $sexHealth = $profile->sections['sex_health'] ?? [];
        $dueDate = $sexHealth['due_date'] ?? null;
        if (($sexHealth['pregnant'] ?? null) !== 'no' && is_string($dueDate)
            && Carbon::parse($dueDate)->startOfDay()->lt($today)) {
            return 'pregnancy';
        }

        // "Pregnant" with no weeks has no due date: treat it as over 42 weeks after it was saved.
        $savedOn = $profile->section_dates['sex_health'] ?? null;
        if (($sexHealth['pregnant'] ?? null) === 'yes' && ! is_string($dueDate) && is_string($savedOn)
            && Carbon::parse($savedOn)->startOfDay()->addWeeks(self::EXPIRE_UNDATED_PREGNANCY_WEEKS)->lt($today)) {
            return 'pregnancy';
        }

        $dates = array_intersect_key($profile->section_dates ?? [], array_flip(HealthProfileSchema::SECTIONS));
        $dismissed = $profile->reminder_dismissed_at?->copy()->startOfDay();

        // Nothing filled in yet: ask once, then stay quiet after a dismissal.
        if ($dates === []) {
            return $dismissed === null ? 'start' : null;
        }

        // The quiet period counts from the later of the last update and the last dismissal.
        $reference = Carbon::parse(max($dates))->startOfDay();
        if ($dismissed !== null && $dismissed->gt($reference)) {
            $reference = $dismissed;
        }

        return $reference->copy()->addDays(self::REVIEW_AFTER_DAYS)->lte($today) ? 'review' : null;
    }

    /**
     * Names (as in the organs table) of scored organs the user says were removed.
     * Only "yes" counts; Uterus applies to women and Prostate to men only.
     *
     * @return list<string>
     */
    public function removedScoredOrgans(?HealthProfile $profile, string $gender): array
    {
        $removed = $profile?->sections['operations']['removed'] ?? [];
        $onlyFor = ['uterus_ovaries' => 'female', 'prostate' => 'male'];

        $organs = [];
        foreach (HealthProfileSchema::REMOVABLE_SCORED as $key => $organ) {
            if (($removed[$key] ?? null) !== 'yes') {
                continue;
            }
            if (isset($onlyFor[$key]) && $onlyFor[$key] !== $gender) {
                continue;
            }
            $organs[] = $organ;
        }

        return $organs;
    }

    private function getOrCreate(User $user): HealthProfile
    {
        $profile = HealthProfile::firstOrCreate(['user_id' => $user->id]);

        // A new row has its database defaults (consent false) only after a reload.
        return $profile->wasRecentlyCreated ? $profile->refresh() : $profile;
    }

    /** Consent off: drop the AI summary from each snapshot but keep the removed-organ list. */
    private function stripSummaries(User $user): void
    {
        HealthReport::where('user_id', $user->id)
            ->whereNotNull('profile_snapshot')
            ->each(function (HealthReport $report) {
                $removed = $report->profile_snapshot['removed'] ?? [];
                $report->profile_snapshot = is_array($removed) && $removed !== []
                    ? ['summary' => null, 'removed' => array_values($removed)]
                    : null;
                $report->save();
            });
    }

    private function wipeSnapshots(User $user): void
    {
        HealthReport::where('user_id', $user->id)
            ->whereNotNull('profile_snapshot')
            ->update(['profile_snapshot' => null]);
    }

    /**
     * The due date is derived from the weeks, never taken from the client. It is
     * worked out when the weeks are first given or change; saving the same weeks
     * again (the form re-sends the whole step) keeps the stored date.
     */
    private function withDueDate(array $data, array $stored, Carbon $today): array
    {
        unset($data['due_date']);

        $weeks = $data['pregnancy_weeks'] ?? null;
        if (! is_int($weeks) || in_array($data['pregnant'] ?? null, ['no', 'not_sure'], true)) {
            return $data;
        }

        $storedDue = $stored['due_date'] ?? null;
        if (($stored['pregnancy_weeks'] ?? null) === $weeks && is_string($storedDue)) {
            $data['due_date'] = $storedDue;

            return $data;
        }

        $data['due_date'] = $today->copy()->startOfDay()
            ->addWeeks(max(0, self::FULL_TERM_WEEKS - $weeks))
            ->toDateString();

        return $data;
    }
}
