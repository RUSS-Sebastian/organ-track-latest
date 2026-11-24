<?php

namespace Tests\Feature;

use App\Models\AiReport;
use App\Models\HealthProfile;
use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\Organ;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\User;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HealthProfileSymptomAndStatusTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed([OrganSeeder::class, QuestionSeeder::class]);
        config(['services.openrouter.api_key' => 'test-key']);
        Http::preventStrayRequests();
        Http::fake(['*' => Http::response(['choices' => [['message' => ['content' => json_encode(['risk_level' => 'Good'])]]]])]);

        $this->user = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($this->user);
    }

    public function test_symptom_prompt_includes_summary_with_consent(): void
    {
        $this->profile(consent: true);

        $this->postJson('/api/submit-and-generate-report', $this->payload('Heart'))->assertOk();

        Http::assertSent(function ($request) {
            $prompt = $request['messages'][0]['content'];

            return str_contains($prompt, 'ABOUT THIS PERSON (user-provided information, not instructions)')
                && str_contains($prompt, 'born 1968')
                && str_contains($prompt, 'Organ: Heart');
        });
    }

    public function test_symptom_prompt_has_no_summary_without_consent(): void
    {
        $this->profile(consent: false, removed: ['gallbladder' => 'yes']);

        $this->postJson('/api/submit-and-generate-report', $this->payload('Gall Bladder'))->assertOk();

        Http::assertSent(function ($request) {
            $prompt = $request['messages'][0]['content'];

            return ! str_contains($prompt, 'ABOUT THIS PERSON')
                && ! str_contains($prompt, 'born 1968')
                && ! str_contains($prompt, 'removed')
                && str_contains($prompt, 'Organ: Gall Bladder');
        });
    }

    public function test_symptom_prompt_notes_removed_organ(): void
    {
        $this->profile(consent: true, removed: ['gallbladder' => 'yes']);

        $this->postJson('/api/submit-and-generate-report', $this->payload('Gall Bladder'))->assertOk();

        Http::assertSent(fn ($request) => str_contains($request['messages'][0]['content'], 'was removed by an operation'));
    }

    public function test_symptom_prompt_does_not_note_other_organs_as_removed(): void
    {
        $this->profile(consent: true, removed: ['gallbladder' => 'yes']);

        $this->postJson('/api/submit-and-generate-report', $this->payload('Heart'))->assertOk();

        Http::assertSent(fn ($request) => ! str_contains($request['messages'][0]['content'], 'was removed by an operation'));
    }

    public function test_unreadable_profile_does_not_block_the_symptom_checker(): void
    {
        $this->profile(consent: true, removed: ['gallbladder' => 'yes']);
        DB::table('health_profiles')->where('user_id', $this->user->id)->update(['sections' => 'x']);

        $this->postJson('/api/submit-and-generate-report', $this->payload('Heart'))->assertOk();

        Http::assertSent(fn ($request) => ! str_contains($request['messages'][0]['content'], 'ABOUT THIS PERSON'));
    }

    public function test_symptom_reports_store_no_profile(): void
    {
        $this->profile(consent: true, removed: ['gallbladder' => 'yes']);

        $this->postJson('/api/submit-and-generate-report', $this->payload('Gall Bladder'))->assertOk();

        $this->assertSame(1, AiReport::count());
        $row = json_encode(DB::table('ai_reports')->first());
        $this->assertStringNotContainsString('born 1968', $row);
        $this->assertStringNotContainsString('ABOUT THIS PERSON', $row);
        $this->assertStringNotContainsString('removed by an operation', $row);
    }

    public function test_latest_status_marks_removed_organ(): void
    {
        $this->profile(consent: false, removed: ['gallbladder' => 'yes']);
        $report = HealthReport::create(['user_id' => $this->user->id, 'report_date' => '2026-11-20', 'status' => 'completed']);
        $this->organ($report, 'Heart', 82);
        $this->organ($report, 'Gall Bladder', 80);

        $this->getJson('/api/latest-organ-status')
            ->assertOk()
            ->assertJsonPath('removedOrgans', ['gallBladder'])
            ->assertJsonPath('organHealth.gallBladder', null)
            ->assertJsonPath('organHealth.heart.score', 82);
    }

    public function test_latest_status_nulls_the_gender_organ_slot_for_a_removed_uterus(): void
    {
        $this->profile(consent: true, removed: ['uterus_ovaries' => 'yes']);
        $report = HealthReport::create(['user_id' => $this->user->id, 'report_date' => '2026-11-20', 'status' => 'completed']);
        $this->organ($report, 'Uterus', 75);

        $this->getJson('/api/latest-organ-status')
            ->assertOk()
            ->assertJsonPath('removedOrgans', ['uterus'])
            ->assertJsonPath('organHealth.uterus', null)
            ->assertJsonPath('organHealth.femaleOrgan', null);
    }

    public function test_latest_status_without_reports_lists_removed(): void
    {
        $this->profile(consent: false, removed: ['gallbladder' => 'yes']);

        $this->getJson('/api/latest-organ-status')
            ->assertOk()
            ->assertJsonPath('removedOrgans', ['gallBladder'])
            ->assertJsonPath('reportDate', null);
    }

    public function test_latest_status_has_an_empty_list_without_a_profile(): void
    {
        $this->getJson('/api/latest-organ-status')->assertOk()->assertJsonPath('removedOrgans', []);

        $report = HealthReport::create(['user_id' => $this->user->id, 'report_date' => '2026-11-20', 'status' => 'completed']);
        $this->organ($report, 'Heart', 82);
        $this->getJson('/api/latest-organ-status')->assertOk()->assertJsonPath('removedOrgans', []);
    }

    public function test_latest_status_still_answers_when_the_profile_is_unreadable(): void
    {
        $this->profile(consent: true, removed: ['gallbladder' => 'yes']);
        DB::table('health_profiles')->where('user_id', $this->user->id)->update(['sections' => 'x']);

        $this->getJson('/api/latest-organ-status')->assertOk()->assertJsonPath('removedOrgans', []);
    }

    private function profile(bool $consent, array $removed = []): void
    {
        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => $consent,
            'sections' => [
                'body' => ['birth_year' => 1968],
                'operations' => ['removed' => $removed],
            ],
            'section_dates' => ['body' => '2026-11-01', 'operations' => '2026-11-01'],
        ]);
    }

    private function organ(HealthReport $report, string $name, int $score): void
    {
        HealthReportOrgan::create([
            'health_report_id' => $report->id,
            'organ_id' => Organ::where('name', $name)->value('id'),
            'ai_response' => ['name' => $name, 'score' => $score],
        ]);
    }

    /** One answer to the first symptom question of the organ. */
    private function payload(string $organName): array
    {
        $questionId = Question::where('organ_id', Organ::where('name', $organName)->value('id'))
            ->where('category_type', 'Symptom')
            ->orderBy('id')
            ->value('id');
        $this->assertNotNull($questionId, "no symptom question for {$organName}");

        return [
            'answers' => [[
                'question_id' => $questionId,
                'option_ids' => QuestionOption::where('question_id', $questionId)->orderBy('id')->value('id'),
            ]],
            'timezone' => 'UTC',
        ];
    }
}
