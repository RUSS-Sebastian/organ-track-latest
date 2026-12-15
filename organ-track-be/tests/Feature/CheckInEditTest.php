<?php

namespace Tests\Feature;

use App\Jobs\GenerateDailyHealthReportJob;
use App\Models\HealthProfile;
use App\Models\HealthReport;
use App\Models\Question;
use App\Models\User;
use App\Models\UserAnswer;
use Carbon\CarbonImmutable;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CheckInEditTest extends TestCase
{
    use RefreshDatabase;

    private string $today;

    private string $yesterday;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        $this->user = User::factory()->create(['gender' => 'female']);
        $this->today = CarbonImmutable::now('UTC')->toDateString();
        $this->yesterday = CarbonImmutable::now('UTC')->subDay()->toDateString();
    }

    private function q(string $code): Question
    {
        return Question::with('options')->where('code', $code)->firstOrFail();
    }

    private function optId(Question $q, int $no): int
    {
        return (int) $q->options->firstWhere('option_no', $no)->id;
    }

    public function test_put_submit_daily_requires_auth_and_returns_404_when_nothing_submitted(): void
    {
        $sleep = $this->q('ACT-SLEEP-01');
        $this->putJson('/api/submit-daily', [
            'answers' => [['question_id' => $sleep->id, 'value' => '7']],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertUnauthorized();

        Sanctum::actingAs($this->user);
        $this->putJson('/api/submit-daily', [
            'answers' => [['question_id' => $sleep->id, 'value' => '7']],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertStatus(404);
    }

    public function test_today_edit_reconstructs_saved_entries_and_put_replaces_todays_answers(): void
    {
        Queue::fake();
        $other = User::factory()->create(['gender' => 'female']);
        $sleep = $this->q('ACT-SLEEP-01');
        $food = $this->q('ACT-FOOD-01');
        $fried = $this->q('ACT-FOOD-03');
        $phq = $this->q('MOOD-PHQ-01');
        $unknownCard = $this->q('ACT-FOOD-05');
        $bp = $this->q('TREND-BP-01B');

        // Keep an untouched answer from yesterday AND another user's answer today
        UserAnswer::create([
            'user_id' => $this->user->id,
            'question_id' => $sleep->id,
            'answer_value' => '8',
            'answer_status' => 'answered',
            'answered_date' => $this->yesterday.' 10:00:00',
        ]);
        UserAnswer::create([
            'user_id' => $other->id,
            'question_id' => $sleep->id,
            'answer_value' => '9',
            'answer_status' => 'answered',
            'answered_date' => $this->today.' 10:00:00',
        ]);

        Sanctum::actingAs($this->user);

        // Initial POST submission
        $initial = $this->postJson('/api/submit-daily', [
            'answers' => [
                ['question_id' => $sleep->id, 'value' => '7.5'],
                ['question_id' => $food->id, 'rows' => [
                    ['option_id' => $this->optId($food, 1), 'value' => '2'],
                    ['option_id' => $this->optId($food, 2), 'value' => '3'],
                ]],
                ['question_id' => $fried->id, 'option_ids' => [$this->optId($fried, 1)]],
                ['question_id' => $phq->id, 'items' => [
                    ['item_no' => 1, 'option_id' => $this->optId($phq, 1)],
                    ['item_no' => 2, 'option_id' => $this->optId($phq, 1)],
                ]],
                ['question_id' => $unknownCard->id, 'status' => 'unknown'],
                ['question_id' => $bp->id, 'rows' => [
                    ['option_id' => $this->optId($bp, 1), 'value' => '120'],
                    ['option_id' => $this->optId($bp, 2), 'value' => '80'],
                ]],
            ],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertOk();

        $reportId = $initial->json('health_report_id');
        HealthReport::whereKey($reportId)->update(['status' => 'completed']);

        // Duplicate POST still returns 409
        $this->postJson('/api/submit-daily', [
            'answers' => [['question_id' => $sleep->id, 'value' => '6']],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertStatus(409);

        // GET /check-in/today?edit=1 returns reconstructed saved_entries
        $editRes = $this->getJson('/api/check-in/today?today='.$this->today.'&edit=1')->assertOk();
        $this->assertTrue($editRes->json('editing'));
        $saved = $editRes->json('saved_entries');
        $this->assertSame('7.5', $saved[(string) $sleep->id]['raw']);
        $this->assertSame('2', $saved[(string) $food->id]['rowValues'][(string) $this->optId($food, 1)]);
        $this->assertSame([1], $saved[(string) $fried->id]['optionNos']);
        $this->assertSame(1, $saved[(string) $phq->id]['items']['1']);
        $this->assertTrue($saved[(string) $unknownCard->id]['unknown']);
        $this->assertSame('120', $saved[(string) $bp->id]['rowValues'][(string) $this->optId($bp, 1)]);

        // Invalid PUT (422) does NOT delete existing answers
        $this->putJson('/api/submit-daily', [
            'answers' => [['question_id' => $sleep->id, 'value' => '999']],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertStatus(422);
        $this->assertSame('7.5', UserAnswer::where('user_id', $this->user->id)->where('question_id', $sleep->id)->whereDate('answered_date', $this->today)->value('answer_value'));

        // Valid PUT replaces today's answers, updates warnings/report, and keeps yesterday + other user
        $revise = $this->putJson('/api/submit-daily', [
            'answers' => [
                ['question_id' => $sleep->id, 'value' => '5.5'],
                ['question_id' => $phq->id, 'items' => [
                    ['item_no' => 1, 'option_id' => $this->optId($phq, 2)],
                    ['item_no' => 2, 'option_id' => $this->optId($phq, 3)],
                ]],
            ],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertOk();

        $this->assertTrue($revise->json('revised'));
        $this->assertSame($reportId, $revise->json('health_report_id'));
        $this->assertSame('see_soon', $revise->json('warnings.0.level'));
        $this->assertSame('pending', HealthReport::findOrFail($reportId)->status);

        // Today's old rows replaced; only 5.5 + 2 PHQ rows exist today for this user
        $this->assertSame('5.5', UserAnswer::where('user_id', $this->user->id)->where('question_id', $sleep->id)->whereDate('answered_date', $this->today)->value('answer_value'));
        $this->assertSame(0, UserAnswer::where('user_id', $this->user->id)->where('question_id', $fried->id)->whereDate('answered_date', $this->today)->count());
        // Yesterday + other user untouched
        $this->assertSame('8', UserAnswer::where('user_id', $this->user->id)->where('question_id', $sleep->id)->whereDate('answered_date', $this->yesterday)->value('answer_value'));
        $this->assertSame('9', UserAnswer::where('user_id', $other->id)->where('question_id', $sleep->id)->whereDate('answered_date', $this->today)->value('answer_value'));

        Queue::assertPushed(GenerateDailyHealthReportJob::class, 2);
    }

    public function test_edit_today_preserves_blood_sugar_follow_ups_for_profile_only_diabetes_user(): void
    {
        Queue::fake();
        Sanctum::actingAs($this->user);

        HealthProfile::create([
            'user_id' => $this->user->id,
            'consent' => true,
            'sections' => ['conditions' => ['diabetes' => ['status' => 'yes']]],
        ]);

        $sugarA = $this->q('TREND-SUGAR-01A');
        $sugarB = $this->q('TREND-SUGAR-01B');
        $sugarR = $this->q('TREND-SUGAR-01R');

        $this->postJson('/api/submit-daily', [
            'answers' => [
                ['question_id' => $sugarA->id, 'option_ids' => [$this->optId($sugarA, 1)]],
                ['question_id' => $sugarB->id, 'option_ids' => [$this->optId($sugarB, 1)]],
                ['question_id' => $sugarR->id, 'value' => '145'],
            ],
            'timezone' => 'UTC',
            'today' => $this->today,
        ])->assertOk();

        $editRes = $this->getJson('/api/check-in/today?today='.$this->today.'&edit=1')->assertOk();

        $this->assertContains('TREND-SUGAR-01A', array_column($editRes->json('questions'), 'code'));
        $followUpCodes = array_column($editRes->json('follow_up_cards'), 'code');
        $this->assertContains('TREND-SUGAR-01B', $followUpCodes);
        $this->assertContains('TREND-SUGAR-01R', $followUpCodes);

        $saved = $editRes->json('saved_entries');
        $this->assertSame([1], $saved[(string) $sugarA->id]['optionNos']);
        $this->assertSame([1], $saved[(string) $sugarB->id]['optionNos']);
        $this->assertSame('145', $saved[(string) $sugarR->id]['raw']);
    }
}
