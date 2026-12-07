<?php

namespace Tests\Feature;

use App\Models\Organ;
use App\Models\Question;
use App\Models\User;
use App\Models\UserAnswer;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BuildUpApiTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        Queue::fake();
        $this->user = User::factory()->create(['gender' => 'female']);
    }

    private function drank(User $user, string $date): void
    {
        UserAnswer::create([
            'user_id' => $user->id,
            'question_id' => Question::where('code', 'ACT-ALC-01')->value('id'),
            'answered_date' => $date,
            'answer_value' => '3',
            'answer_status' => 'answered',
        ]);
    }

    private function organId(string $name): int
    {
        return Organ::where('name', $name)->value('id');
    }

    public function test_build_up_lists_the_users_organs(): void
    {
        $this->drank($this->user, now()->toDateString());
        Sanctum::actingAs($this->user);

        $response = $this->getJson('/api/organs/build-up')->assertOk();

        $response->assertJsonPath('date', now()->toDateString());
        $this->assertCount(15, $response->json('organs'));
        $liver = collect($response->json('organs'))->firstWhere('name', 'Liver');
        $this->assertSame(1, $liver['watch']);
        $this->assertSame($this->organId('Liver'), $liver['organ_id']);
    }

    public function test_the_devices_date_is_used_only_when_close_to_the_servers(): void
    {
        Sanctum::actingAs($this->user);
        $tomorrow = now()->addDay()->toDateString();

        $this->getJson("/api/organs/build-up?today={$tomorrow}")->assertOk()->assertJsonPath('date', $tomorrow);
        $this->getJson('/api/organs/build-up?today=2001-01-01')->assertOk()->assertJsonPath('date', now()->toDateString());
        $this->getJson('/api/organs/build-up?today[]=x')->assertOk()->assertJsonPath('date', now()->toDateString());
    }

    public function test_detail_returns_the_organs_lines(): void
    {
        $this->drank($this->user, now()->toDateString());
        Sanctum::actingAs($this->user);

        $this->getJson('/api/organs/'.$this->organId('Liver').'/build-up')
            ->assertOk()
            ->assertJsonPath('name', 'Liver')
            ->assertJsonPath('watch.0.code', 'ACT-ALC-01')
            ->assertJsonStructure(['organ_id', 'removed', 'watch', 'helping', 'weak', 'not_enough']);
    }

    public function test_detail_404_for_an_organ_the_user_does_not_have(): void
    {
        Sanctum::actingAs($this->user);

        $this->getJson('/api/organs/'.$this->organId('Prostate').'/build-up')->assertNotFound();
        $this->getJson('/api/organs/9999/build-up')->assertNotFound();
    }

    public function test_unauthenticated_gets_401(): void
    {
        $this->getJson('/api/organs/build-up')->assertUnauthorized();
        $this->getJson('/api/organs/1/build-up')->assertUnauthorized();
    }

    public function test_build_up_ignores_other_users(): void
    {
        $this->drank(User::factory()->create(['gender' => 'female']), now()->toDateString());
        Sanctum::actingAs($this->user);

        $response = $this->getJson('/api/organs/build-up')->assertOk();

        $this->assertSame(0, collect($response->json('organs'))->sum('watch'));
    }

    public function test_submit_returns_todays_effects(): void
    {
        Sanctum::actingAs($this->user);

        $response = $this->postJson('/api/submit-daily', [
            'answers' => [['question_id' => Question::where('code', 'ACT-ALC-01')->value('id'), 'value' => 2]],
            'timezone' => 'UTC',
        ])->assertOk();

        $this->assertSame('ACT-ALC-01', $response->json('today_effects.0.code'));
        $this->assertContains('Liver', $response->json('today_effects.0.organs'));
    }
}
