<?php

namespace Tests\Feature;

use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\OrganScoreHistory;
use App\Models\User;
use Database\Seeders\OrganSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * GET /api/organ-report/{organId} and /api/organ-report-specific/{organId}:
 * which daily report they read.
 */
class OrganReportTest extends TestCase
{
    use RefreshDatabase;

    private const HEART = 1;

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

    public function test_a_newer_report_that_is_still_processing_does_not_hide_the_last_result(): void
    {
        $this->completedReport('2026-11-20', 68);
        $this->travel(1)->minute();
        $this->report('2026-11-21', 'processing'); // newest, but has no organ results yet

        $this->getJson('/api/organ-report/' . self::HEART)
            ->assertOk()
            ->assertJsonPath('score', 68);

        $this->getJson('/api/organ-report-specific/' . self::HEART)
            ->assertOk()
            ->assertJsonPath('is_fallback', false)
            ->assertJsonPath('report_date', '2026-11-20')
            ->assertJsonPath('score', 68);
    }

    public function test_a_failed_newest_report_does_not_hide_the_last_result(): void
    {
        $this->completedReport('2026-11-20', 68);
        $this->travel(1)->minute();
        $this->report('2026-11-21', 'failed');

        $this->getJson('/api/organ-report-specific/' . self::HEART)
            ->assertOk()
            ->assertJsonPath('is_fallback', false)
            ->assertJsonPath('report_date', '2026-11-20');
    }

    public function test_the_latest_report_is_the_newest_day_not_the_last_one_created(): void
    {
        $this->completedReport('2026-11-22', 70);
        $this->travel(1)->minute();
        $this->completedReport('2026-11-20', 66); // saved later, but an older day

        $this->getJson('/api/organ-report-specific/' . self::HEART)
            ->assertOk()
            ->assertJsonPath('report_date', '2026-11-22')
            ->assertJsonPath('score', 70);

        $this->getJson('/api/organ-report/' . self::HEART)
            ->assertOk()
            ->assertJsonPath('score', 70);
    }

    public function test_a_requested_date_without_results_still_gives_the_fallback(): void
    {
        $this->completedReport('2026-11-20', 68);
        $this->report('2026-11-21', 'processing');
        OrganScoreHistory::create([
            'user_id' => $this->user->id, 'organ_id' => self::HEART, 'report_date' => '2026-11-20', 'score' => 68,
        ]);

        $this->getJson('/api/organ-report-specific/' . self::HEART . '?date=2026-11-21')
            ->assertOk()
            ->assertJsonPath('is_fallback', true)
            ->assertJsonPath('score', 68);
    }

    public function test_an_organ_that_was_never_scored_has_fallback_score_zero(): void
    {
        $this->getJson('/api/organ-report-specific/' . self::HEART)
            ->assertOk()
            ->assertJsonPath('is_fallback', true)
            ->assertJsonPath('score', 0);

        $this->getJson('/api/organ-report/' . self::HEART)->assertNotFound();
    }

    public function test_other_users_reports_are_never_used(): void
    {
        $other = User::factory()->create();
        $report = HealthReport::create(['user_id' => $other->id, 'report_date' => '2026-11-20', 'status' => 'completed']);
        $this->organ($report, 90);

        $this->getJson('/api/organ-report-specific/' . self::HEART)->assertOk()->assertJsonPath('is_fallback', true);
        $this->getJson('/api/organ-report/' . self::HEART)->assertNotFound();
    }

    // ---- helpers ---------------------------------------------------------

    private function report(string $date, string $status): HealthReport
    {
        return HealthReport::create(['user_id' => $this->user->id, 'report_date' => $date, 'status' => $status]);
    }

    private function completedReport(string $date, int $score): HealthReport
    {
        $report = $this->report($date, 'completed');
        $this->organ($report, $score);

        return $report;
    }

    private function organ(HealthReport $report, int $score): void
    {
        HealthReportOrgan::create([
            'health_report_id' => $report->id,
            'organ_id' => self::HEART,
            'ai_response' => ['name' => 'Heart', 'score' => $score],
        ]);
    }
}
