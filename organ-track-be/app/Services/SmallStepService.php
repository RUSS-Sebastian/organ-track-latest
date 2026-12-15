<?php

namespace App\Services;

use App\Models\SmallStep;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Manages the user's "One Small Step" habit loop: daily check-in, 7-day streak,
 * and bilingual step suggestions prioritized from the user's active watch habits.
 */
class SmallStepService
{
    private const CODE_ALIASES = [
        'ACT-ALC-01' => 'ACT-ALC-02',
        'GATE-TOB-01' => 'ACT-TOB-01',
    ];

    /** @var array<string, array{habit_code: string, title_en: string, title_mm: string}> */
    private const CATALOG = [
        'ACT-DRINK-02' => [
            'habit_code' => 'ACT-DRINK-02',
            'title_en' => 'Swap one sweet drink today for plain tea or unsweetened drink',
            'title_mm' => 'ဒီနေ့ အချိုရည်တစ်ခွက်အစား သကြားမပါတဲ့ ရေနွေးကြမ်း သောက်ကြည့်ပါ',
        ],
        'ACT-TOB-01' => [
            'habit_code' => 'ACT-TOB-01',
            'title_en' => 'Delay your first cigarette or cheroot by 1 hour today',
            'title_mm' => 'ဒီနေ့ ပထမဆုံး ဆေးလိပ်ကို ၁ နာရီ နောက်ဆုတ်ကြည့်ပါ',
        ],
        'ACT-BETEL-01' => [
            'habit_code' => 'ACT-BETEL-01',
            'title_en' => 'Cut down by 1–2 betel quids today (or skip tobacco in the quid)',
            'title_mm' => 'ဒီနေ့ ကွမ်းယာ ၁–၂ ယာ လျှော့စားပါ (သို့မဟုတ် ဆေးရွက်ကြီး မထည့်ပါနဲ့)',
        ],
        'ACT-ALC-02' => [
            'habit_code' => 'ACT-ALC-02',
            'title_en' => 'Make today an alcohol-free day (or cut 1 drink)',
            'title_mm' => 'ဒီနေ့ အရက်မသောက်တဲ့နေ့ ဖြစ်အောင် ကြိုးစားပါ (သို့မဟုတ် ၁ ခွက် လျှော့ပါ)',
        ],
        'ACT-FOOD-01' => [
            'habit_code' => 'ACT-FOOD-01',
            'title_en' => 'Add 1 extra portion of vegetables or fruit to a meal today',
            'title_mm' => 'ဒီနေ့ ထမင်းတစ်နပ်မှာ ဟင်းသီးဟင်းရွက် သို့မဟုတ် သစ်သီး ၁ ပုံ ထပ်ထည့်စားပါ',
        ],
        'ACT-FOOD-03' => [
            'habit_code' => 'ACT-FOOD-03',
            'title_en' => 'Swap one fried snack or dish today for steamed, boiled, or grilled food',
            'title_mm' => 'ဒီနေ့ အကြော်တစ်မျိုးအစား ပြုတ်၊ ပေါင်း သို့မဟုတ် ကင်ထားတဲ့ အစာ စားကြည့်ပါ',
        ],
        'ACT-FOOD-05' => [
            'habit_code' => 'ACT-FOOD-05',
            'title_en' => 'Skip adding extra salt, fish sauce, or ngapi at 1 meal today',
            'title_mm' => 'ဒီနေ့ ထမင်းတစ်နပ်မှာ ဆား၊ ငံပြာရည် သို့မဟုတ် ငပိ ထပ်မထည့်ဘဲ စားကြည့်ပါ',
        ],
        'ACT-SLEEP-01' => [
            'habit_code' => 'ACT-SLEEP-01',
            'title_en' => 'Go to bed 20–30 minutes earlier tonight without screens',
            'title_mm' => 'ဒီည ဖုန်းမကြည့်ဘဲ မိနစ် ၂၀–၃၀ စောစော အိပ်ရာဝင်ကြည့်ပါ',
        ],
        'ACT-MOVE-01' => [
            'habit_code' => 'ACT-MOVE-01',
            'title_en' => 'Take a 15-minute brisk walk or light movement break today',
            'title_mm' => 'ဒီနေ့ ၁၅ မိနစ်ခန့် ခပ်သွက်သွက် လမ်းလျှောက် သို့မဟုတ် လှုပ်ရှားကြည့်ပါ',
        ],
        'ACT-MED-01' => [
            'habit_code' => 'ACT-MED-01',
            'title_en' => 'Set a daily reminder to take your regular medicines as directed',
            'title_mm' => 'ပုံမှန်ဆေးတွေကို ညွှန်ကြားထားတဲ့အတိုင်း သောက်ဖို့ နေ့စဉ် သတိပေးချက် ထားပါ',
        ],
    ];

    /** @var list<string> */
    private const UNIVERSAL_FALLBACK_CODES = ['ACT-MOVE-01', 'ACT-SLEEP-01', 'ACT-DRINK-02'];

    public function __construct(private HabitBuildUpService $buildUp)
    {
    }

    /** @return array{date: string, active: ?array<string, mixed>, suggestions: list<array<string, string>>} */
    public function today(User $user, string $date): array
    {
        $active = SmallStep::where('user_id', $user->id)
            ->active()
            ->latest('id')
            ->first();

        return [
            'date' => $date,
            'active' => $active ? $this->formatActive($active, $date) : null,
            'suggestions' => $this->suggestionsFor($user, $date),
        ];
    }

    /** @return array<string, mixed> */
    public function setStep(User $user, array $data, string $today): array
    {
        $titleEn = trim((string) $data['title_en']);
        $titleMm = isset($data['title_mm']) && trim((string) $data['title_mm']) !== ''
            ? trim((string) $data['title_mm'])
            : $titleEn;

        $step = DB::transaction(function () use ($user, $data, $titleEn, $titleMm, $today) {
            SmallStep::where('user_id', $user->id)
                ->active()
                ->update(['status' => SmallStep::STATUS_ARCHIVED]);

            return SmallStep::create([
                'user_id' => $user->id,
                'habit_code' => $data['habit_code'] ?? null,
                'title_en' => $titleEn,
                'title_mm' => $titleMm,
                'status' => SmallStep::STATUS_ACTIVE,
                'started_on' => $today,
                'last_checked_on' => null,
                'last_outcome' => null,
                'streak_7d' => 0,
                'recent_outcomes' => [],
            ]);
        });

        return $this->formatActive($step, $today);
    }

    /** @return array<string, mixed>|null */
    public function checkIn(User $user, string $status, string $date): ?array
    {
        $step = SmallStep::where('user_id', $user->id)
            ->active()
            ->latest('id')
            ->first();

        if (! $step) {
            return null;
        }

        $cutoff14 = CarbonImmutable::createFromFormat('Y-m-d', $date)->subDays(14)->toDateString();
        $outcomes = is_array($step->recent_outcomes) ? $step->recent_outcomes : [];
        $outcomes[$date] = $status;
        $outcomes = array_filter(
            $outcomes,
            fn ($day) => is_string($day) && $day >= $cutoff14,
            ARRAY_FILTER_USE_KEY
        );
        ksort($outcomes);

        $step->update([
            'recent_outcomes' => $outcomes,
            'last_checked_on' => $date,
            'last_outcome' => $status,
            'streak_7d' => self::streak7d($outcomes, $date),
        ]);

        return $this->formatActive($step->refresh(), $date);
    }

    /** @return list<array{habit_code: string, title_en: string, title_mm: string}> */
    private function suggestionsFor(User $user, string $date): array
    {
        $suggestions = [];
        $seen = [];

        foreach ($this->buildUp->watchHabitCodes($user, $date) as $code) {
            $mapped = self::CODE_ALIASES[$code] ?? $code;
            if (! isset(self::CATALOG[$mapped]) || isset($seen[$mapped])) {
                continue;
            }
            $seen[$mapped] = true;
            $suggestions[] = self::CATALOG[$mapped];
            if (count($suggestions) >= 4) {
                return $suggestions;
            }
        }

        foreach (self::UNIVERSAL_FALLBACK_CODES as $code) {
            if (count($suggestions) >= 3) {
                break;
            }
            if (isset($seen[$code])) {
                continue;
            }
            $seen[$code] = true;
            $suggestions[] = self::CATALOG[$code];
        }

        return $suggestions;
    }

    /** @return array<string, mixed> */
    private function formatActive(SmallStep $step, string $date): array
    {
        $lastCheckedOn = $step->last_checked_on?->toDateString();

        return [
            'id' => $step->id,
            'habit_code' => $step->habit_code,
            'title_en' => $step->title_en,
            'title_mm' => $step->title_mm,
            'started_on' => $step->started_on->toDateString(),
            'last_checked_on' => $lastCheckedOn,
            'last_outcome' => $step->last_outcome,
            'streak_7d' => self::streak7d($step->recent_outcomes ?? [], $date),
            'checked_today' => $lastCheckedOn === $date,
            'needs_check' => $step->started_on->toDateString() < $date && ($lastCheckedOn === null || $lastCheckedOn < $date),
        ];
    }

    public static function streak7d(array $outcomes, string $date): int
    {
        $windowStart = CarbonImmutable::createFromFormat('Y-m-d', $date)->subDays(6)->toDateString();
        $count = 0;

        foreach ($outcomes as $day => $outcome) {
            if (is_string($day) && $day >= $windowStart && $day <= $date && $outcome === SmallStep::OUTCOME_DONE) {
                $count++;
            }
        }

        return $count;
    }
}
