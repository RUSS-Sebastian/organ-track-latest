<?php

namespace Tests\Feature;

use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\User;
use Database\Seeders\OrganSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LatestOrganStatusTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(OrganSeeder::class);
        $this->user = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($this->user);
    }

    public function test_without_reports_every_organ_is_null(): void
    {
        $this->getJson('/api/latest-organ-status')
            ->assertOk()
            ->assertJson(['userId' => $this->user->id, 'gender' => null, 'reportDate' => null])
            ->assertJsonPath('organHealth.heart', null)
            ->assertJsonPath('organHealth.femaleOrgan', null);
    }

    public function test_statuses_and_scores_come_from_the_latest_report_with_results(): void
    {
        $done = $this->report('2026-11-20', 'completed');
        $this->organ($done, 1, 'Heart', 82);
        $this->organ($done, 4, 'Liver', 66);
        $this->organ($done, 9, 'Gall Bladder', 41);
        $this->organ($done, 16, 'Uterus', 75);

        // Today's report is still being prepared: no organs yet. It must not hide yesterday's results.
        $this->report('2026-11-21', 'processing');

        $this->getJson('/api/latest-organ-status')
            ->assertOk()
            ->assertJson([
                'gender' => 'female',
                'reportDate' => '2026-11-20',
                'organHealth' => [
                    'heart' => ['status' => 'Good', 'score' => 82],
                    'liver' => ['status' => 'Moderate', 'score' => 66],
                    'gallBladder' => ['status' => 'Needs Attention', 'score' => 41],
                    'uterus' => ['status' => 'Good', 'score' => 75],
                    'brain' => null,
                ],
            ]);
    }

    public function test_only_the_signed_in_users_reports_are_used(): void
    {
        $other = User::factory()->create();
        $report = HealthReport::create(['user_id' => $other->id, 'report_date' => '2026-11-20', 'status' => 'completed']);
        $this->organ($report, 1, 'Heart', 90);

        $this->getJson('/api/latest-organ-status')
            ->assertOk()
            ->assertJsonPath('reportDate', null)
            ->assertJsonPath('organHealth.heart', null);
    }

    private function report(string $date, string $status): HealthReport
    {
        return HealthReport::create(['user_id' => $this->user->id, 'report_date' => $date, 'status' => $status]);
    }

    private function organ(HealthReport $report, int $organId, string $name, int $score): void
    {
        HealthReportOrgan::create([
            'health_report_id' => $report->id,
            'organ_id' => $organId,
            'ai_response' => ['name' => $name, 'score' => $score],
        ]);
    }
}
