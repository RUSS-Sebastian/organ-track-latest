<?php

namespace App\Services;

use App\Models\CaregiverShare;
use App\Models\HealthReport;
use App\Models\OpenSign;
use App\Models\Question;
use App\Models\SmallStep;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Manages revocable caregiver/family-helper share links and builds strictly
 * privacy-safe 7-day wellness summaries (never leaking email, health profile
 * conditions/medicines/allergies, sensitive habits, or specific sign labels).
 */
class CaregiverShareService
{
    public const MAX_ACTIVE_SHARES = 5;

    /** @var list<string> */
    public const SENSITIVE_HABIT_CODES = [
        'ACT-TOB-01',
        'ACT-BETEL-01',
        'ACT-ALC-01',
        'ACT-ALC-02',
        'GATE-TOB-01',
        'GATE-BETEL-01',
        'GATE-ALC-01',
    ];

    private const DISCLAIMER_EN = 'Self-reported wellness summary only — not a medical diagnosis. Private health conditions, medicines, and personal answers are hidden.';

    private const DISCLAIMER_MM = 'မိမိကိုယ်တိုင် ဖြည့်သွင်းထားသော အကျဉ်းချုပ်သာဖြစ်ပြီး ဆေးဘက်ဆိုင်ရာ ရောဂါရှာဖွေချက် မဟုတ်ပါ။ ကိုယ်ရေးကိုယ်တာ ကျန်းမာရေးအချက်အလက်များနှင့် ဆေးဝါးများကို ဖုံးကွယ်ထားပါသည်။';

    public function __construct(private HabitBuildUpService $buildUp)
    {
    }

    /** @return array<string, mixed> */
    public function listForUser(User $user, string $today): array
    {
        $shares = CaregiverShare::where('user_id', $user->id)
            ->orderByDesc('id')
            ->get()
            ->map(fn (CaregiverShare $share) => $this->formatShare($share))
            ->values()
            ->all();

        $summary = $this->buildWeeklySummary($user, $today);

        return [
            'shares' => $shares,
            'max_active' => self::MAX_ACTIVE_SHARES,
            'weekly_text_en' => $this->formatWeeklyTextEn($summary),
            'weekly_text_mm' => $this->formatWeeklyTextMm($summary),
        ];
    }

    /**
     * @return array{share: array<string, mixed>, token: string, share_path: string}
     *
     * @throws ValidationException
     */
    public function createForUser(User $user, string $label, ?int $expiresInDays = 30): array
    {
        $activeCount = CaregiverShare::where('user_id', $user->id)->active()->count();

        if ($activeCount >= self::MAX_ACTIVE_SHARES) {
            throw ValidationException::withMessages([
                'label' => ['Maximum active caregiver links (5) reached. Revoke an old link first.'],
            ]);
        }

        $rawToken = bin2hex(random_bytes(24));
        $days = $expiresInDays ?? 30;

        $share = CaregiverShare::create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $rawToken),
            'label' => trim($label),
            'expires_at' => now()->addDays($days),
        ]);

        return [
            'share' => $this->formatShare($share),
            'token' => $rawToken,
            'share_path' => "/caregiver/{$rawToken}",
        ];
    }

    public function revokeForUser(User $user, int $shareId): bool
    {
        $share = CaregiverShare::where('user_id', $user->id)->find($shareId);

        if (! $share) {
            return false;
        }

        if ($share->revoked_at === null) {
            $share->revoked_at = now();
            $share->save();
        }

        return true;
    }

    /** @return array<string, mixed>|null */
    public function publicSummaryByToken(string $rawToken, string $today): ?array
    {
        $token = trim($rawToken);
        if ($token === '') {
            return null;
        }

        $share = CaregiverShare::with('user')
            ->where('token_hash', hash('sha256', $token))
            ->active()
            ->first();

        if (! $share || ! $share->user) {
            return null;
        }

        $share->last_viewed_at = now();
        $share->save();

        return $this->buildWeeklySummary($share->user, $today) + [
            'label' => $share->label,
        ];
    }

    /** @return array<string, mixed> */
    public function buildWeeklySummary(User $user, string $today): array
    {
        $checkInDays = $this->countCheckInDays($user, $today);
        $smallStep = $this->safeSmallStep($user, $today);

        $summaries = $this->buildUp->summaries($user, $today);
        $organsToWatchCount = 0;
        $organsHelpingCount = 0;

        foreach ($summaries as $item) {
            if (! empty($item['removed'])) {
                continue;
            }
            if (($item['watch'] ?? 0) > 0) {
                $organsToWatchCount++;
            }
            if (($item['helping'] ?? 0) > 0) {
                $organsHelpingCount++;
            }
        }

        $openSignsCount = OpenSign::open()
            ->where('user_id', $user->id)
            ->where(fn ($q) => $q->whereNull('snoozed_until')->orWhereDate('snoozed_until', '<', $today))
            ->count();

        $hasUrgentWarning = $openSignsCount > 0;

        return [
            'display_name' => $user->name,
            'generated_on' => $today,
            'window_days' => 7,
            'check_in_days' => $checkInDays,
            'small_step' => $smallStep,
            'organs_to_watch_count' => $organsToWatchCount,
            'organs_helping_count' => $organsHelpingCount,
            'open_signs_count' => $openSignsCount,
            'has_urgent_warning' => $hasUrgentWarning,
            'needs_doctor_visit_note' => $hasUrgentWarning || $openSignsCount > 0,
            'disclaimer_en' => self::DISCLAIMER_EN,
            'disclaimer_mm' => self::DISCLAIMER_MM,
        ];
    }

    /** @return array<string, mixed> */
    private function formatShare(CaregiverShare $share): array
    {
        return [
            'id' => $share->id,
            'label' => $share->label,
            'created_at' => $share->created_at?->toIso8601String(),
            'expires_at' => $share->expires_at?->toIso8601String(),
            'revoked_at' => $share->revoked_at?->toIso8601String(),
            'last_viewed_at' => $share->last_viewed_at?->toIso8601String(),
            'is_active' => $share->isActive(),
        ];
    }

    private function countCheckInDays(User $user, string $today): int
    {
        $start = CarbonImmutable::createFromFormat('Y-m-d', $today)->subDays(6)->toDateString();

        $reportDates = HealthReport::where('user_id', $user->id)
            ->whereDate('report_date', '>=', $start)
            ->whereDate('report_date', '<=', $today)
            ->pluck('report_date')
            ->map(fn ($d) => substr((string) $d, 0, 10))
            ->all();

        $answerDates = DB::table('user_answers')
            ->where('user_id', $user->id)
            ->whereNull('ai_report_id')
            ->whereDate('answered_date', '>=', $start)
            ->whereDate('answered_date', '<=', $today)
            ->pluck('answered_date')
            ->map(fn ($d) => substr((string) $d, 0, 10))
            ->all();

        $distinct = count(array_unique([...$reportDates, ...$answerDates]));

        return min(7, max(0, $distinct));
    }

    /** @return array{title_en: string, title_mm: string, streak_7d: int}|null */
    private function safeSmallStep(User $user, string $today): ?array
    {
        $step = SmallStep::where('user_id', $user->id)
            ->active()
            ->latest('id')
            ->first();

        if (! $step) {
            return null;
        }

        $code = $step->habit_code;
        if ($code !== null && $code !== '') {
            if (in_array($code, self::SENSITIVE_HABIT_CODES, true)) {
                return null;
            }
            $question = Question::where('code', $code)->first(['config']);
            if ((bool) ($question?->config['sensitive'] ?? false)) {
                return null;
            }
        }

        $outcomes = is_array($step->recent_outcomes) ? $step->recent_outcomes : [];

        return [
            'title_en' => $step->title_en,
            'title_mm' => $step->title_mm,
            'streak_7d' => SmallStepService::streak7d($outcomes, $today),
        ];
    }

    /** @param array<string, mixed> $summary */
    private function formatWeeklyTextEn(array $summary): string
    {
        $lines = [
            "OrganTRACK Weekly Summary for {$summary['display_name']} ({$summary['generated_on']})",
            "Check-in days (last 7 days): {$summary['check_in_days']}/7",
            "Organs with helping habits: {$summary['organs_helping_count']}",
            "Organs with habits to watch: {$summary['organs_to_watch_count']}",
        ];

        if ($summary['small_step'] !== null) {
            $step = $summary['small_step'];
            $lines[] = "Current small step: {$step['title_en']} ({$step['streak_7d']}/7 days)";
        }

        if ($summary['has_urgent_warning']) {
            $lines[] = "Follow-up note: {$summary['open_signs_count']} active warning sign(s) flagged — consider arranging a doctor or clinic visit.";
        }

        $lines[] = $summary['disclaimer_en'];

        return implode("\n", $lines);
    }

    /** @param array<string, mixed> $summary */
    private function formatWeeklyTextMm(array $summary): string
    {
        $lines = [
            "{$summary['display_name']} အတွက် OrganTRACK အပတ်စဉ် အကျဉ်းချုပ် ({$summary['generated_on']})",
            "ပြီးခဲ့သည့် ၇ ရက်အတွင်း စစ်ဆေးမှုပြုလုပ်ခဲ့သော ရက်: {$summary['check_in_days']}/7 ရက်",
            "ကောင်းမွန်သော အလေ့အကျင့်များ ရှိနေသည့် ကိုယ်တွင်းအင်္ဂါ အရေအတွက်: {$summary['organs_helping_count']}",
            "ဂရုပြုစောင့်ကြည့်ရန် အလေ့အကျင့်များ ရှိနေသည့် ကိုယ်တွင်းအင်္ဂါ အရေအတွက်: {$summary['organs_to_watch_count']}",
        ];

        if ($summary['small_step'] !== null) {
            $step = $summary['small_step'];
            $lines[] = "လက်ရှိ ခြေလှမ်းငယ်: {$step['title_mm']} ({$step['streak_7d']}/7 ရက်)";
        }

        if ($summary['has_urgent_warning']) {
            $lines[] = "သတိပြုရန်: ဆက်လက်စောင့်ကြည့်နေသော သတိပေးချက် {$summary['open_signs_count']} ခု ရှိနေပါသည် — ဆရာဝန် သို့မဟုတ် ဆေးခန်းသို့ ပြသရန် စဉ်းစားပါ။";
        }

        $lines[] = $summary['disclaimer_mm'];

        return implode("\n", $lines);
    }
}
