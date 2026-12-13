<?php

namespace App\Services;

use App\Models\AiReport;
use App\Models\CaregiverShare;
use App\Models\EmergencyContact;
use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\OpenSign;
use App\Models\SmallStep;
use App\Models\SymptomCheck;
use App\Models\User;
use App\Models\UserAnswer;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Exports all personal & health data for a user and handles permanent
 * account deletion (including tokens, related records, and avatar file).
 */
class AccountService
{
    /** @return array<string, mixed> */
    public function exportForUser(User $user): array
    {
        return [
            'exported_at' => now()->utc()->toIso8601String(),
            'account' => [
                'name' => $user->name,
                'email' => $user->email,
                'gender' => $user->gender,
                'language_preference' => $user->language_preference ?? 'Eng',
                'day_reset_hour' => (int) ($user->day_reset_hour ?? 0),
                'privacy_mask_default' => (bool) ($user->privacy_mask_default ?? false),
                'google_connected' => $user->google_id !== null,
                'email_verified_at' => $user->email_verified_at?->toIso8601String(),
                'created_at' => $user->created_at?->toIso8601String(),
            ],
            'health_profile' => $this->exportHealthProfile($user),
            'daily_reports' => $this->exportDailyReports($user),
            'daily_answers' => $this->exportDailyAnswers($user),
            'symptom_checks' => $this->exportSymptomChecks($user),
            'symptom_reports' => $this->exportSymptomReports($user),
            'open_signs' => $this->exportOpenSigns($user),
            'small_steps' => $this->exportSmallSteps($user),
            'caregiver_shares' => $this->exportCaregiverShares($user),
            'emergency_contacts' => $this->exportEmergencyContacts($user),
        ];
    }

    public function deleteAccount(User $user): void
    {
        $avatarPath = $user->image;
        $email = $user->email;

        DB::transaction(function () use ($user, $email) {
            $user->tokens()->delete();

            if ($email !== null && $email !== '') {
                DB::table('password_reset_tokens')->where('email', $email)->delete();
            }

            DB::table('user_caregiver_shares')->where('user_id', $user->id)->delete();
            DB::table('user_emergency_contacts')->where('user_id', $user->id)->delete();
            DB::table('user_small_steps')->where('user_id', $user->id)->delete();
            DB::table('user_open_signs')->where('user_id', $user->id)->delete();
            DB::table('symptom_checks')->where('user_id', $user->id)->delete();
            DB::table('health_profiles')->where('user_id', $user->id)->delete();
            DB::table('user_answers')->where('user_id', $user->id)->delete();
            DB::table('ai_reports')->where('user_id', $user->id)->delete();

            $reportIds = DB::table('health_reports')->where('user_id', $user->id)->pluck('id');
            if ($reportIds->isNotEmpty()) {
                DB::table('health_report_organs')->whereIn('health_report_id', $reportIds)->delete();
            }

            DB::table('health_reports')->where('user_id', $user->id)->delete();
            DB::table('organ_score_histories')->where('user_id', $user->id)->delete();

            $user->delete();
        });

        if ($avatarPath && Storage::disk('public')->exists($avatarPath)) {
            Storage::disk('public')->delete($avatarPath);
        }
    }

    /** @return array<string, mixed>|null */
    private function exportHealthProfile(User $user): ?array
    {
        $profile = $user->healthProfile()->first();
        if (! $profile) {
            return null;
        }

        try {
            $sections = $profile->sections ?? [];
        } catch (\Throwable) {
            $sections = [];
        }

        return [
            'consent' => (bool) $profile->consent,
            'sections' => $sections,
            'section_dates' => $profile->section_dates ?? [],
        ];
    }

    /** @return list<array<string, mixed>> */
    private function exportDailyReports(User $user): array
    {
        return HealthReport::with('organs.organ')
            ->where('user_id', $user->id)
            ->orderByDesc('report_date')
            ->orderByDesc('id')
            ->get()
            ->map(fn (HealthReport $report) => [
                'id' => $report->id,
                'report_date' => (string) $report->report_date,
                'status' => $report->status,
                'note' => $report->note,
                'organs' => $report->organs->map(fn (HealthReportOrgan $organRow) => [
                    'id' => $organRow->id,
                    'organ_id' => $organRow->organ_id,
                    'organ_name' => $organRow->organ?->name ?? ($organRow->ai_response['name'] ?? null),
                    'ai_response' => $organRow->ai_response,
                ])->values()->all(),
            ])
            ->values()
            ->all();
    }

    /** @return list<array<string, mixed>> */
    private function exportDailyAnswers(User $user): array
    {
        return UserAnswer::where('user_id', $user->id)
            ->whereNull('ai_report_id')
            ->orderBy('answered_date')
            ->orderBy('id')
            ->get(['id', 'question_id', 'option_id', 'answer_value', 'answer_status', 'answered_date'])
            ->map(fn (UserAnswer $answer) => [
                'id' => $answer->id,
                'question_id' => $answer->question_id,
                'option_id' => $answer->option_id,
                'answer_value' => $answer->answer_value,
                'answer_status' => $answer->answer_status,
                'answered_date' => (string) $answer->answered_date,
            ])
            ->values()
            ->all();
    }

    /** @return list<array<string, mixed>> */
    private function exportSymptomChecks(User $user): array
    {
        return SymptomCheck::where('user_id', $user->id)
            ->orderByDesc('checked_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (SymptomCheck $check) => [
                'id' => $check->id,
                'title_en' => $check->title_en,
                'title_mm' => $check->title_mm,
                'urgency_level' => $check->urgency_level,
                'status' => $check->status,
                'checked_date' => $check->checked_date?->toDateString(),
                'checked_at' => $check->checked_at?->toIso8601String(),
                'saw_doctor_at' => $check->saw_doctor_at?->toIso8601String(),
                'answers_snapshot' => $check->answers_snapshot,
                'triage_result' => $check->triage_result,
                'ai_guidance' => $check->ai_guidance,
            ])
            ->values()
            ->all();
    }

    /** @return list<array<string, mixed>> */
    private function exportSymptomReports(User $user): array
    {
        $reports = AiReport::where('user_id', $user->id)
            ->orderByDesc('answered_date')
            ->orderByDesc('id')
            ->get();

        $reportIds = $reports->pluck('id')->all();
        $organNames = [];

        if ($reportIds !== []) {
            $organNames = UserAnswer::query()
                ->whereIn('user_answers.ai_report_id', $reportIds)
                ->join('questions', 'questions.id', '=', 'user_answers.question_id')
                ->join('organs', 'organs.id', '=', 'questions.organ_id')
                ->select('user_answers.ai_report_id', 'organs.name as organ_name')
                ->distinct()
                ->orderBy('organs.id')
                ->get()
                ->groupBy('ai_report_id')
                ->map(fn ($rows) => $rows->first()?->organ_name)
                ->all();
        }

        return $reports->map(fn (AiReport $report) => [
            'id' => $report->id,
            'report_name' => $report->report_name,
            'organ_name' => $organNames[$report->id] ?? null,
            'answered_date' => (string) $report->answered_date,
            'ai_response' => $report->ai_response,
        ])->values()->all();
    }

    /** @return list<array<string, mixed>> */
    private function exportOpenSigns(User $user): array
    {
        return OpenSign::where('user_id', $user->id)
            ->orderByDesc('opened_on')
            ->orderByDesc('id')
            ->get()
            ->map(fn (OpenSign $sign) => [
                'id' => $sign->id,
                'sign_code' => $sign->sign_code,
                'status' => $sign->status,
                'opened_on' => $sign->opened_on?->toDateString(),
                'last_asked_on' => $sign->last_asked_on?->toDateString(),
                'fever_ended_on' => $sign->fever_ended_on?->toDateString(),
                'resolved_on' => $sign->resolved_on?->toDateString(),
                'snoozed_until' => $sign->snoozed_until?->toDateString(),
            ])
            ->values()
            ->all();
    }

    /** @return list<array<string, mixed>> */
    private function exportSmallSteps(User $user): array
    {
        return SmallStep::where('user_id', $user->id)
            ->orderByDesc('id')
            ->get()
            ->map(fn (SmallStep $step) => [
                'id' => $step->id,
                'habit_code' => $step->habit_code,
                'title_en' => $step->title_en,
                'title_mm' => $step->title_mm,
                'status' => $step->status,
                'started_on' => $step->started_on?->toDateString(),
                'last_checked_on' => $step->last_checked_on?->toDateString(),
                'last_outcome' => $step->last_outcome,
                'streak_7d' => (int) $step->streak_7d,
                'recent_outcomes' => $step->recent_outcomes ?? [],
            ])
            ->values()
            ->all();
    }

    /** @return list<array<string, mixed>> */
    private function exportEmergencyContacts(User $user): array
    {
        return EmergencyContact::where('user_id', $user->id)
            ->orderBy('id')
            ->get()
            ->map(fn (EmergencyContact $contact) => [
                'id' => $contact->id,
                'label' => $contact->label,
                'phone' => $contact->phone,
                'category' => $contact->category,
                'note' => $contact->note,
                'created_at' => $contact->created_at?->toIso8601String(),
            ])
            ->values()
            ->all();
    }

    /** @return list<array<string, mixed>> */
    private function exportCaregiverShares(User $user): array
    {
        return CaregiverShare::where('user_id', $user->id)
            ->orderByDesc('id')
            ->get()
            ->map(fn (CaregiverShare $share) => [
                'id' => $share->id,
                'label' => $share->label,
                'created_at' => $share->created_at?->toIso8601String(),
                'expires_at' => $share->expires_at?->toIso8601String(),
                'revoked_at' => $share->revoked_at?->toIso8601String(),
                'last_viewed_at' => $share->last_viewed_at?->toIso8601String(),
            ])
            ->values()
            ->all();
    }
}
