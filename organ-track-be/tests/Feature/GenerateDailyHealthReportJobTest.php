<?php

namespace Tests\Feature;

use App\Jobs\GenerateDailyHealthReportJob;
use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\OrganScoreHistory;
use App\Models\User;
use App\Services\AiReportService;
use Database\Seeders\OrganSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GenerateDailyHealthReportJobTest extends TestCase
{
    use RefreshDatabase;

    private const ORGAN_MAP = [
        'Heart' => 1, 'Brain' => 2, 'Lungs' => 3, 'Liver' => 4,
        'Kidney' => 5, 'Stomach' => 6, 'Muscles' => 7, 'Intestine' => 8,
        'Gall Bladder' => 9, 'Pancreas' => 10, 'Skin' => 11, 'Bladder' => 12,
        'Blood Vessels' => 13, 'Bone' => 14, 'Prostate' => 15, 'Uterus' => 16,
    ];

    private const DATE = '2026-11-20';

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(OrganSeeder::class);
        config(['services.openrouter.api_key' => 'test-key']);
        Http::preventStrayRequests();
    }

    public function test_saves_all_15_organs_and_completes_the_report(): void
    {
        $report = $this->makeReport();
        $this->fakeAi($this->aiOrgans());

        $this->runJob($report);

        $this->assertSame('completed', $report->fresh()->status);
        $this->assertSame(15, HealthReportOrgan::where('health_report_id', $report->id)->count());
        $this->assertSame(15, OrganScoreHistory::where('user_id', $report->user_id)->count());
        $this->assertSame(0, HealthReportOrgan::where('organ_id', 16)->count(), 'Uterus must not be saved for a male user');
    }

    public function test_scores_are_limited_to_two_points_per_day_and_0_to_100(): void
    {
        $report = $this->makeReport();
        $this->fakeAi($this->aiOrgans([
            'Heart' => 90,      // previous 75 -> at most 77
            'Brain' => -10,     // previous 1  -> not below 0
            'Lungs' => 120,     // previous 99 -> not above 100
            'Liver' => 'high',  // not a number -> keep previous 70
            'Kidney' => 74.6,   // within range -> rounded to 75
        ]));

        $this->runJob($report, ['Heart' => 75, 'Brain' => 1, 'Lungs' => 99, 'Liver' => 70, 'Kidney' => 75]);

        $expected = ['Heart' => 77, 'Brain' => 0, 'Lungs' => 100, 'Liver' => 70, 'Kidney' => 75];
        foreach ($expected as $organ => $score) {
            $organId = self::ORGAN_MAP[$organ];
            $this->assertSame($score, $this->savedScore($report, $organId), "$organ score history");
            $this->assertSame($score, $this->savedOrgan($report, $organId)->ai_response['score'], "$organ report score");
        }
    }

    public function test_organ_without_previous_score_starts_from_75(): void
    {
        $report = $this->makeReport();
        $this->fakeAi($this->aiOrgans(['Bone' => 50]));

        $this->runJob($report, []);

        $this->assertSame(73, $this->savedScore($report, self::ORGAN_MAP['Bone']));
    }

    public function test_retry_after_a_partial_failure_does_not_duplicate_rows(): void
    {
        $report = $this->makeReport('failed');

        // Rows left behind by an earlier, interrupted run.
        foreach ([1, 2, 3] as $organId) {
            HealthReportOrgan::create(['health_report_id' => $report->id, 'organ_id' => $organId, 'ai_response' => ['score' => 10]]);
            OrganScoreHistory::create(['user_id' => $report->user_id, 'organ_id' => $organId, 'report_date' => self::DATE, 'score' => 10]);
        }

        $this->fakeAi($this->aiOrgans());
        $this->runJob($report);

        $this->assertSame('completed', $report->fresh()->status);
        $this->assertSame(15, HealthReportOrgan::where('health_report_id', $report->id)->count());
        $this->assertSame(15, OrganScoreHistory::where('user_id', $report->user_id)->count());
        $this->assertSame(75, $this->savedScore($report, 1), 'old partial row is overwritten');
    }

    public function test_a_second_run_of_a_completed_report_does_nothing(): void
    {
        $report = $this->makeReport();
        $this->fakeAi($this->aiOrgans());

        $this->runJob($report);
        $this->runJob($report);

        Http::assertSentCount(1);
        $this->assertSame(15, HealthReportOrgan::where('health_report_id', $report->id)->count());
    }

    public function test_missing_organ_fails_the_attempt_and_saves_nothing(): void
    {
        $report = $this->makeReport();
        $organs = array_values(array_filter($this->aiOrgans(), fn ($o) => $o['name'] !== 'Bone'));
        $this->fakeAi($organs);

        try {
            $this->runJob($report);
            $this->fail('Expected the job to throw');
        } catch (\RuntimeException $e) {
            $this->assertStringContainsString('Bone', $e->getMessage());
        }

        $this->assertSame(0, HealthReportOrgan::count());
        $this->assertSame(0, OrganScoreHistory::count());
        $this->assertNotSame('completed', $report->fresh()->status);
    }

    public function test_organ_names_are_matched_case_insensitively(): void
    {
        $report = $this->makeReport();
        $organs = $this->aiOrgans();
        $organs[0]['name'] = '  HEART ';
        $organs[8]['name'] = 'gall bladder';
        $this->fakeAi($organs);

        $this->runJob($report);

        $this->assertSame('completed', $report->fresh()->status);
        $this->assertSame('Heart', $this->savedOrgan($report, 1)->ai_response['name']);
    }

    public function test_organ_ids_come_from_the_organs_table(): void
    {
        // Same organs, different ids: the job must not assume 1-16.
        $organs = DB::table('organs')->orderBy('id')->get();
        DB::table('organs')->delete();
        foreach ($organs as $organ) {
            DB::table('organs')->insert(['id' => $organ->id + 100, 'name' => $organ->name, 'gender' => $organ->gender]);
        }

        $report = $this->makeReport();
        $this->fakeAi($this->aiOrgans());

        $this->runJob($report);

        $this->assertSame('completed', $report->fresh()->status);
        $this->assertEqualsCanonicalizing(
            array_map(fn ($id) => $id + 100, array_merge(range(1, 14), [15])),
            HealthReportOrgan::where('health_report_id', $report->id)->pluck('organ_id')->all(),
        );
        $this->assertSame('Heart', $this->savedOrgan($report, 101)->ai_response['name']);
    }

    public function test_an_expected_organ_missing_from_the_organs_table_fails_the_attempt(): void
    {
        DB::table('organs')->where('name', 'Prostate')->delete();

        $report = $this->makeReport();
        $this->fakeAi($this->aiOrgans());

        try {
            $this->runJob($report);
            $this->fail('Expected the job to throw');
        } catch (\RuntimeException $e) {
            $this->assertStringContainsString('Prostate', $e->getMessage());
        }

        $this->assertSame(0, HealthReportOrgan::count());
    }

    public function test_an_empty_organs_table_fails_the_attempt_instead_of_saving_a_partial_report(): void
    {
        DB::table('organs')->delete();

        $report = $this->makeReport();
        $this->fakeAi($this->aiOrgans());

        try {
            $this->runJob($report);
            $this->fail('Expected the job to throw');
        } catch (\RuntimeException $e) {
            $this->assertStringContainsString('no common organs', $e->getMessage());
        }

        $this->assertSame(0, HealthReportOrgan::count());
        $this->assertNotSame('completed', $report->fresh()->status);
    }

    public function test_failed_handler_marks_the_report_failed(): void
    {
        $report = $this->makeReport('processing');

        $this->makeJob($report)->failed(new \Exception('AI down'));

        $this->assertSame('failed', $report->fresh()->status);
    }

    // ----- helpers -----

    private function makeReport(string $status = 'pending'): HealthReport
    {
        $user = User::factory()->create(['gender' => 'male']);

        return HealthReport::create([
            'user_id' => $user->id,
            'report_date' => self::DATE,
            'status' => $status,
        ]);
    }

    /** 14 common organs + Prostate, each with score 75 unless overridden. */
    private function aiOrgans(array $scores = []): array
    {
        $organs = [];
        foreach (array_keys(self::ORGAN_MAP) as $name) {
            if ($name === 'Uterus') {
                continue;
            }
            $organs[] = [
                'name' => $name,
                'score' => array_key_exists($name, $scores) ? $scores[$name] : 75,
                'summary' => "$name summary",
                'positive_effects' => [],
                'negative_effects' => [],
                'identified_conditions' => [],
                'recommendations' => [],
            ];
        }

        return $organs;
    }

    private function fakeAi(array $organs): void
    {
        Http::fake([
            'openrouter.ai/*' => Http::response([
                'choices' => [['message' => ['content' => json_encode(['organs' => $organs])]]],
            ]),
        ]);
    }

    private function makeJob(HealthReport $report, ?array $prevScores = null): GenerateDailyHealthReportJob
    {
        $prevScores ??= array_fill_keys(array_diff(array_keys(self::ORGAN_MAP), ['Uterus']), 75);

        return new GenerateDailyHealthReportJob($report->id, "Q1: Test\nAnswer: Yes\n", $prevScores, 'Prostate');
    }

    private function runJob(HealthReport $report, ?array $prevScores = null): void
    {
        $this->makeJob($report, $prevScores)->handle(app(AiReportService::class));
    }

    private function savedScore(HealthReport $report, int $organId): int
    {
        return OrganScoreHistory::where('user_id', $report->user_id)->where('organ_id', $organId)->value('score');
    }

    private function savedOrgan(HealthReport $report, int $organId): HealthReportOrgan
    {
        return HealthReportOrgan::where('health_report_id', $report->id)->where('organ_id', $organId)->firstOrFail();
    }
}
