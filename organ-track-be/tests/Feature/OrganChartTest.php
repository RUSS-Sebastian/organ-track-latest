<?php

namespace Tests\Feature;

use App\Models\OrganScoreHistory;
use App\Models\User;
use Database\Seeders\OrganSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * GET /api/organ-chart/{organId}: the score trend of one organ for the
 * current period and the period before it.
 */
class OrganChartTest extends TestCase
{
    use RefreshDatabase;

    private const HEART = 1;
    private const PROSTATE = 15;
    private const UTERUS = 16;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(OrganSeeder::class);
        $this->user = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($this->user);
    }

    protected function tearDown(): void
    {
        $this->travelBack();
        parent::tearDown();
    }

    // ---- previous week ---------------------------------------------------

    public function test_previous_week_is_the_week_before_on_every_weekday(): void
    {
        // Mon 2026-11-16 .. Sun 2026-11-22 is last week; Mon 23 .. Sun 29 is this week.
        $this->scoreEveryDay('2026-11-09', '2026-11-29');

        foreach (range(23, 29) as $day) {
            $this->travelTo("2026-11-$day 12:00:00");

            $json = $this->chart('week')->assertOk()->json();

            $this->assertSame(
                $this->dates('2026-11-23', '2026-11-29'),
                array_keys($json['current']),
                "current week on 2026-11-$day"
            );
            $this->assertSame(
                $this->dates('2026-11-16', '2026-11-22'),
                array_keys($json['previous']),
                "previous week on 2026-11-$day"
            );
        }
    }

    public function test_week_boundaries_are_inclusive(): void
    {
        $this->score('2026-11-15', 70); // Sunday before last week
        $this->score('2026-11-16', 71); // Monday of last week
        $this->score('2026-11-22', 72); // Sunday of last week
        $this->score('2026-11-23', 73); // Monday of this week
        $this->score('2026-11-29', 74); // Sunday of this week
        $this->score('2026-11-30', 75); // Monday of next week

        $this->travelTo('2026-11-26 09:00:00');

        $this->chart('week')->assertOk()->assertExactJson([
            'organId' => '1',
            'range' => 'week',
            'current' => ['2026-11-23' => 73, '2026-11-29' => 74],
            'previous' => ['2026-11-16' => 71, '2026-11-22' => 72],
        ]);
    }

    // ---- previous month --------------------------------------------------

    public function test_previous_month_is_right_on_the_29th_30th_and_31st(): void
    {
        $cases = [
            '2026-03-31' => ['2026-02-01', '2026-02-28'],
            '2026-03-29' => ['2026-02-01', '2026-02-28'],
            '2026-05-31' => ['2026-04-01', '2026-04-30'],
            '2026-10-31' => ['2026-09-01', '2026-09-30'],
            '2026-12-31' => ['2026-11-01', '2026-11-30'],
            '2027-03-30' => ['2027-02-01', '2027-02-28'],
            '2028-03-31' => ['2028-02-01', '2028-02-29'], // leap year
        ];

        foreach ($cases as $today => [$prevStart, $prevEnd]) {
            OrganScoreHistory::query()->delete();
            $this->scoreEveryDay(date('Y-m-d', strtotime("$prevStart -35 days")), date('Y-m-t', strtotime($today)));

            $this->travelTo("$today 12:00:00");
            $json = $this->chart('month')->assertOk()->json();

            $this->assertSame($prevStart, array_key_first($json['previous']), "previous month on $today");
            $this->assertSame($prevEnd, array_key_last($json['previous']), "previous month on $today");
            $this->assertSame(substr($today, 0, 7) . '-01', array_key_first($json['current']), "current month on $today");
            $this->assertSame(date('Y-m-t', strtotime($today)), array_key_last($json['current']), "current month on $today");
        }
    }

    public function test_previous_month_of_january_is_december_of_last_year(): void
    {
        $this->scoreEveryDay('2025-12-01', '2026-01-31');
        $this->travelTo('2026-01-31 12:00:00');

        $json = $this->chart('month')->assertOk()->json();

        $this->assertSame('2025-12-01', array_key_first($json['previous']));
        $this->assertSame('2025-12-31', array_key_last($json['previous']));
        $this->assertSame('2026-01-01', array_key_first($json['current']));
    }

    // ---- year ------------------------------------------------------------

    public function test_year_compares_with_the_year_before_including_leap_day(): void
    {
        $this->score('2027-12-31', 60);
        $this->score('2028-01-01', 61);
        $this->score('2028-02-29', 62);
        $this->score('2028-12-31', 63);
        $this->score('2029-01-01', 64);

        $this->travelTo('2028-02-29 12:00:00');

        $this->chart('year')->assertOk()->assertExactJson([
            'organId' => '1',
            'range' => 'year',
            'current' => ['2028-01-01' => 61, '2028-02-29' => 62, '2028-12-31' => 63],
            'previous' => ['2027-12-31' => 60],
        ]);
    }

    // ---- time zone -------------------------------------------------------

    public function test_a_check_in_just_after_local_midnight_is_in_the_users_current_week(): void
    {
        // 2026-11-22 19:30 UTC is already Monday 2026-11-23 02:00 in Myanmar (UTC+6:30).
        $this->travelTo('2026-11-22 19:30:00');
        $this->score('2026-11-23', 70);
        $this->score('2026-11-22', 69);

        $local = $this->chart('week', ['timezone' => 'Asia/Yangon'])->assertOk()->json();
        $this->assertSame(['2026-11-23' => 70], $local['current']);
        $this->assertSame(['2026-11-22' => 69], $local['previous']);

        // Without a time zone the server's own (UTC) calendar is used.
        $utc = $this->chart('week')->assertOk()->json();
        $this->assertSame(['2026-11-22' => 69], $utc['current']);
    }

    public function test_the_old_names_browsers_report_for_a_zone_are_accepted(): void
    {
        // Chrome and Edge report Myanmar as "Asia/Rangoon", not "Asia/Yangon".
        $this->travelTo('2026-11-22 19:30:00'); // Monday 2026-11-23 02:00 in Myanmar
        $this->score('2026-11-23', 70);
        $this->score('2026-11-22', 69);

        foreach (['Asia/Rangoon', 'Asia/Yangon'] as $zone) {
            $json = $this->chart('week', ['timezone' => $zone])->assertOk()->json();

            $this->assertSame(['2026-11-23' => 70], $json['current'], $zone);
            $this->assertSame(['2026-11-22' => 69], $json['previous'], $zone);
        }
    }

    public function test_an_unknown_time_zone_falls_back_to_the_server_zone(): void
    {
        $this->travelTo('2026-11-25 12:00:00');
        $this->score('2026-11-24', 70);

        $this->chart('week', ['timezone' => 'Not/AZone'])
            ->assertOk()
            ->assertJsonPath('current.2026-11-24', 70);
    }

    // ---- validation ------------------------------------------------------

    public function test_an_invalid_range_is_a_400(): void
    {
        $this->chart('decade')->assertStatus(400)->assertJson(['error' => 'Invalid range']);
    }

    public function test_an_unknown_organ_is_a_404(): void
    {
        $this->getJson('/api/organ-chart/9999?range=week')
            ->assertNotFound()
            ->assertJson(['error' => 'Organ not found']);
    }

    public function test_the_other_genders_organ_is_a_404_but_the_own_one_works(): void
    {
        // The user is female: Prostate (15) is not tracked, Uterus (16) is.
        $this->getJson('/api/organ-chart/' . self::PROSTATE . '?range=week')->assertNotFound();
        $this->getJson('/api/organ-chart/' . self::UTERUS . '?range=week')->assertOk();
    }

    // ---- ownership -------------------------------------------------------

    public function test_only_the_signed_in_users_scores_and_the_requested_organ_are_used(): void
    {
        $this->travelTo('2026-11-25 12:00:00');
        $other = User::factory()->create();

        $this->score('2026-11-24', 70);
        $this->score('2026-11-24', 10, userId: $other->id);
        $this->score('2026-11-24', 20, organId: 2);

        $this->chart('week')->assertOk()->assertJsonPath('current', ['2026-11-24' => 70]);
    }

    public function test_without_scores_the_chart_is_empty(): void
    {
        $this->travelTo('2026-11-25 12:00:00');

        $json = $this->chart('week')->assertOk()->json();

        $this->assertSame([], $json['current']);
        $this->assertSame([], $json['previous']);
    }

    // ---- helpers ---------------------------------------------------------

    private function chart(string $range, array $extra = [])
    {
        return $this->getJson('/api/organ-chart/' . self::HEART . '?' . http_build_query(['range' => $range] + $extra));
    }

    private function score(string $date, int $score, ?int $userId = null, int $organId = self::HEART): void
    {
        OrganScoreHistory::create([
            'user_id' => $userId ?? $this->user->id,
            'organ_id' => $organId,
            'report_date' => $date,
            'score' => $score,
        ]);
    }

    private function scoreEveryDay(string $from, string $to): void
    {
        foreach ($this->dates($from, $to) as $i => $date) {
            $this->score($date, 50 + ($i % 40));
        }
    }

    /** @return string[] every date from $from to $to, inclusive */
    private function dates(string $from, string $to): array
    {
        $dates = [];
        for ($t = strtotime($from); $t <= strtotime($to); $t = strtotime('+1 day', $t)) {
            $dates[] = date('Y-m-d', $t);
        }

        return $dates;
    }
}
