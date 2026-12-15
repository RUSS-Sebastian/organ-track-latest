<?php

namespace Tests\Feature;

use App\Models\Organ;
use App\Models\Question;
use App\Models\QuestionOption;
use App\Models\User;
use App\Models\UserAnswer;
use App\Services\HabitBuildUpService;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class NewOrgansTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
    }

    private function pickOption(User $user, string $code, int $optionNo, string $date): void
    {
        $question = Question::where('code', $code)->firstOrFail();
        $option = QuestionOption::where('question_id', $question->id)->where('option_no', $optionNo)->firstOrFail();

        UserAnswer::create([
            'user_id' => $user->id,
            'question_id' => $question->id,
            'option_id' => $option->id,
            'answered_date' => $date,
            'answer_status' => 'answered',
        ]);
    }

    public function test_new_organs_and_gender_visibility(): void
    {
        $this->assertSame(19, Organ::count());

        $female = User::factory()->create(['gender' => 'female']);
        $male = User::factory()->create(['gender' => 'male']);
        $today = now()->toDateString();

        $service = app(HabitBuildUpService::class);
        $femaleNames = array_column($service->summaries($female, $today), 'name');
        $maleNames = array_column($service->summaries($male, $today), 'name');

        $this->assertContains('Mouth & Teeth', $femaleNames);
        $this->assertContains('Eyes', $femaleNames);
        $this->assertContains('Breasts', $femaleNames);

        $this->assertContains('Mouth & Teeth', $maleNames);
        $this->assertContains('Eyes', $maleNames);
        $this->assertNotContains('Breasts', $maleNames);

        Sanctum::actingAs($male);
        $this->getJson('/api/organs/19/build-up')->assertNotFound();
    }

    public function test_new_organ_symptom_questions_are_seeded_and_accessible(): void
    {
        $female = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($female);

        $mouth = $this->getJson('/api/organs/17')->assertOk();
        $this->assertSame('Mouth & Teeth', $mouth->json('organ_name'));
        $this->assertCount(8, $mouth->json('questions'));

        $eyes = $this->getJson('/api/organs/18')->assertOk();
        $this->assertSame('Eyes', $eyes->json('organ_name'));
        $this->assertCount(7, $eyes->json('questions'));

        $breasts = $this->getJson('/api/organs/19')->assertOk();
        $this->assertSame('Breasts', $breasts->json('organ_name'));
        $this->assertCount(8, $breasts->json('questions'));
    }

    public function test_sun_protection_credits_eyes_only_for_shade_midday_or_hat_umbrella(): void
    {
        $today = '2026-12-15';
        $hatUser = User::factory()->create(['gender' => 'male']);
        $sunscreenUser = User::factory()->create(['gender' => 'male']);

        foreach (['2026-12-13', '2026-12-14', '2026-12-15'] as $d) {
            $this->pickOption($hatUser, 'ACT-HEAT-02', 3, $d);       // wide-brimmed hat / umbrella
            $this->pickOption($sunscreenUser, 'ACT-HEAT-02', 5, $d); // sunscreen only
        }

        $service = app(HabitBuildUpService::class);
        $eyesId = Organ::where('name', 'Eyes')->value('id');
        $skinId = Organ::where('name', 'Skin')->value('id');

        $hatEyes = $service->detail($hatUser, $eyesId, $today);
        $this->assertSame(['ACT-HEAT-02'], array_column($hatEyes['helping'], 'code'));

        $sunscreenEyes = $service->detail($sunscreenUser, $eyesId, $today);
        $this->assertSame([], $sunscreenEyes['helping']);

        $sunscreenSkin = $service->detail($sunscreenUser, $skinId, $today);
        $this->assertSame(['ACT-HEAT-02'], array_column($sunscreenSkin['helping'], 'code'));
    }

    public function test_denture_wearers_are_not_locked_into_not_enough_for_mouth_and_teeth(): void
    {
        $today = '2026-12-15';
        $user = User::factory()->create(['gender' => 'female']);

        // Answer all non-denture Mouth & Teeth counted harms negatively/clearly across 3 days
        $this->pickOption($user, 'GATE-BETEL-01', 1, $today); // never betel
        $this->pickOption($user, 'GATE-ALC-01', 1, $today);   // never alcohol
        $this->pickOption($user, 'GATE-TOB-01', 1, $today);   // never tobacco
        $drinkQ = Question::where('code', 'ACT-DRINK-02')->firstOrFail();
        $drinkOpt1 = QuestionOption::where('question_id', $drinkQ->id)->where('option_no', 1)->firstOrFail();
        foreach (['2026-12-13', '2026-12-14', '2026-12-15'] as $d) {
            UserAnswer::create([
                'user_id' => $user->id,
                'question_id' => $drinkQ->id,
                'option_id' => $drinkOpt1->id,
                'answer_value' => '0',
                'answered_date' => $d,
                'answer_status' => 'answered',
            ]);
            $this->pickOption($user, 'ACT-HYG-02', 4, $d); // full dentures / no natural teeth
        }

        $mouthId = Organ::where('name', 'Mouth & Teeth')->value('id');
        $detail = app(HabitBuildUpService::class)->detail($user, $mouthId, $today);

        $this->assertTrue($detail['enough']);
        $this->assertSame([], $detail['watch']);
    }

    public function test_female_habits_link_to_breasts(): void
    {
        $today = '2026-12-15';
        $female = User::factory()->create(['gender' => 'female']);

        foreach (['2026-12-13', '2026-12-14', '2026-12-15'] as $d) {
            $this->pickOption($female, 'ACT-MOVE-01', 1, $d);
        }
        $alcId = Question::where('code', 'ACT-ALC-01')->value('id');
        UserAnswer::create([
            'user_id' => $female->id,
            'question_id' => $alcId,
            'answered_date' => $today,
            'answer_value' => '2',
            'answer_status' => 'answered',
        ]);

        $breastsId = Organ::where('name', 'Breasts')->value('id');
        $detail = app(HabitBuildUpService::class)->detail($female, $breastsId, $today);

        $this->assertSame(['ACT-ALC-01'], array_column($detail['watch'], 'code'));
        $this->assertSame(['ACT-MOVE-01'], array_column($detail['helping'], 'code'));
    }
}
