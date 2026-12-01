<?php

namespace Tests\Feature;

use App\Models\AiReport;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\User;
use App\Models\UserAnswer;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TrackHistoryTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed([OrganSeeder::class, QuestionSeeder::class]);
        $this->user = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($this->user);
    }

    /** A symptom report with one saved answer to a question about $organId. */
    private function report(string $date, array $aiResponse, int $organId, ?User $user = null): AiReport
    {
        $owner = $user ?? $this->user;
        $report = AiReport::create([
            'user_id' => $owner->id,
            'answered_date' => $date,
            'ai_response' => $aiResponse,
            'report_name' => 'Track',
        ]);
        $question = Question::where('organ_id', $organId)->where('category_type', 'Symptom')->firstOrFail();
        UserAnswer::create([
            'user_id' => $owner->id,
            'ai_report_id' => $report->id,
            'question_id' => $question->id,
            'option_id' => QuestionOption::where('question_id', $question->id)->firstOrFail()->id,
            'answered_date' => $date,
        ]);

        return $report;
    }

    public function test_history_is_newest_first_with_organ_and_risk_level(): void
    {
        $old = $this->report('2026-11-01 09:00:00', ['risk_level' => 'Good'], 1);
        $new = $this->report('2026-11-15 09:00:00', ['risk_level' => 'High'], 2);
        $failed = $this->report('2026-11-10 09:00:00', [], 1);

        $response = $this->getJson('/api/tracks')->assertOk();

        $this->assertSame([$new->id, $failed->id, $old->id], array_column($response->json('data'), 'id'));
        $response->assertJsonPath('data.0.risk_level', 'High')
            ->assertJsonPath('data.0.organ_id', 2)
            ->assertJsonPath('data.0.organ_name', Question::find(Question::where('organ_id', 2)->value('id'))->organ->name)
            ->assertJsonPath('data.1.risk_level', 'Unknown')
            ->assertJsonPath('pagination.totalItems', 3);
    }

    public function test_history_only_lists_the_callers_reports(): void
    {
        $this->report('2026-11-01 09:00:00', ['risk_level' => 'Good'], 1, User::factory()->create());
        $mine = $this->report('2026-11-02 09:00:00', ['risk_level' => 'Good'], 1);

        $this->getJson('/api/tracks')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $mine->id);
    }

    public function test_per_page_is_capped(): void
    {
        $this->getJson('/api/tracks?perPage=100000')->assertOk()->assertJsonPath('pagination.perPage', 50);
        $this->getJson('/api/tracks?perPage=0')->assertOk()->assertJsonPath('pagination.perPage', 1);
    }

    public function test_rename_and_delete_only_touch_the_callers_reports(): void
    {
        $mine = $this->report('2026-11-02 09:00:00', ['risk_level' => 'Good'], 1);
        $other = $this->report('2026-11-02 09:00:00', ['risk_level' => 'Good'], 1, User::factory()->create());

        $this->putJson("/api/tracks/{$mine->id}", ['report_name' => 'Chest pain'])->assertOk();
        $this->assertSame('Chest pain', $mine->fresh()->report_name);
        $this->putJson("/api/tracks/{$other->id}", ['report_name' => 'x'])->assertNotFound();

        $this->deleteJson("/api/tracks/{$other->id}")->assertNotFound();
        $this->deleteJson("/api/tracks/{$mine->id}")->assertOk();
        $this->assertNull($mine->fresh());
        $this->assertNotNull($other->fresh());
    }
}
