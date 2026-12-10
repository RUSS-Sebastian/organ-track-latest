<?php

namespace Tests\Feature;

use App\Models\AiReport;
use App\Models\HealthProfile;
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
