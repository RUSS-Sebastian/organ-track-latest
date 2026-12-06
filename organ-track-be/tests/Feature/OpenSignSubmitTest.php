<?php

namespace Tests\Feature;

use App\Models\OpenSign;
use App\Models\Question;
use App\Models\User;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OpenSignSubmitTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        Queue::fake();
        $this->user = User::factory()->create(['gender' => 'female']);
        Sanctum::actingAs($this->user);
    }

    private function q(string $code): Question
    {
        return Question::where('code', $code)->firstOrFail();
    }

    private function opt(string $code, int $no): int
    {
        return $this->q($code)->options()->where('option_no', $no)->value('id');
    }

    private function submit(array $answers, mixed $followUps = null)
    {
        $body = ['answers' => $answers, 'timezone' => 'UTC'];
        if ($followUps !== null) {
            $body['follow_ups'] = $followUps;
        }

        return $this->postJson('/api/submit-daily', $body);
    }

    private function sweep(int ...$numbers): array
    {
        return ['question_id' => $this->q('SIGN-SCREEN-01')->id, 'option_ids' => array_map(fn ($n) => $this->opt('SIGN-SCREEN-01', $n), $numbers)];
    }

    private function food(): array
    {
        return ['question_id' => $this->q('ACT-FOOD-03')->id, 'option_ids' => $this->opt('ACT-FOOD-03', 1)];
    }

    public function test_sweep_serious_tick_opens_a_sign(): void
    {
        $this->submit([$this->sweep(14)])->assertOk();

        $this->assertSame(['SIGN-SCREEN-01#14' => 'active'], OpenSign::pluck('status', 'sign_code')->all());
    }

    public function test_sweep_fever_tick_opens_fever_watch(): void
    {
        $this->submit([$this->sweep(25)])->assertOk();

        $this->assertSame(['SIGN-FEVER-01' => 'fever_watch'], OpenSign::pluck('status', 'sign_code')->all());
    }

    public function test_a_low_level_sign_opens_nothing(): void
    {
        $this->submit([$this->sweep(8)])->assertOk();

        $this->assertSame(0, OpenSign::count());
    }

    public function test_rejected_submission_opens_nothing(): void
    {
        $this->submit([$this->sweep(14), ['question_id' => $this->q('ACT-SLEEP-01')->id, 'value' => 'abc']])->assertStatus(422);

        $this->assertSame(0, OpenSign::count());
    }

    public function test_saw_doctor_closes_and_other_users_sign_is_untouched(): void
    {
        $mine = OpenSign::create(['user_id' => $this->user->id, 'sign_code' => 'SIGN-SCREEN-01#14', 'status' => 'active', 'opened_on' => '2027-01-01', 'last_asked_on' => '2027-01-01']);
        $theirs = OpenSign::create(['user_id' => User::factory()->create()->id, 'sign_code' => 'SIGN-SCREEN-01#14', 'status' => 'active', 'opened_on' => '2027-01-01', 'last_asked_on' => '2027-01-01']);

        $this->submit([$this->food()], [['id' => $mine->id, 'answer' => 'saw_doctor'], ['id' => $theirs->id, 'answer' => 'saw_doctor']])->assertOk();

        $this->assertSame('clinic_seen', $mine->fresh()->status);
        $this->assertSame('active', $theirs->fresh()->status);
    }

    public function test_still_there_comes_back_as_a_warning(): void
    {
        $sign = OpenSign::create(['user_id' => $this->user->id, 'sign_code' => 'SIGN-SCREEN-01#14', 'status' => 'active', 'opened_on' => '2027-01-01', 'last_asked_on' => '2027-01-01']);

        $response = $this->submit([$this->food()], [['id' => $sign->id, 'answer' => 'still_there']])->assertOk();

        $this->assertSame(14, $response->json('warnings.0.option_no'));
        $this->assertSame('urgent_today', $response->json('warnings.0.level'));
        $this->assertTrue($response->json('warnings.0.still_there'));
    }

    public function test_went_away_keeps_the_sign_open(): void
    {
        $sign = OpenSign::create(['user_id' => $this->user->id, 'sign_code' => 'SIGN-SCREEN-01#14', 'status' => 'active', 'opened_on' => '2027-01-01', 'last_asked_on' => '2027-01-01']);

        $response = $this->submit([$this->food()], [['id' => $sign->id, 'answer' => 'went_away']])->assertOk();

        $this->assertSame('active', $sign->fresh()->status);
        $this->assertSame([], $response->json('warnings'));
    }

    public function test_fever_answers_alone_are_accepted_and_a3_sets_the_end_date(): void
    {
        $fever = OpenSign::create(['user_id' => $this->user->id, 'sign_code' => 'SIGN-FEVER-01', 'status' => 'fever_watch', 'opened_on' => '2027-01-01', 'last_asked_on' => '2027-01-01']);

        $this->submit([
            ['question_id' => $this->q('SIGN-FEVER-01A')->id, 'option_ids' => $this->opt('SIGN-FEVER-01A', 3)],
            ['question_id' => $this->q('SIGN-FEVER-01B')->id, 'option_ids' => [$this->opt('SIGN-FEVER-01B', 11)]],
        ])->assertOk();

        $this->assertNotNull($fever->fresh()->fever_ended_on);
        $this->assertSame(now('UTC')->toDateString(), $fever->fresh()->last_asked_on->toDateString());
    }

    public function test_fever_part_b_emergency_option_returns_an_emergency_warning(): void
    {
        $response = $this->submit([['question_id' => $this->q('SIGN-FEVER-01B')->id, 'option_ids' => [$this->opt('SIGN-FEVER-01B', 10), $this->opt('SIGN-FEVER-01B', 1)]]])->assertOk();

        $this->assertSame(['emergency_now', 'urgent_today'], array_column($response->json('warnings'), 'level'));
        $this->assertSame('SIGN-FEVER-01B', $response->json('warnings.0.code'));
    }

    public function test_fever_a2_returns_urgent_today(): void
    {
        $response = $this->submit([['question_id' => $this->q('SIGN-FEVER-01A')->id, 'option_ids' => $this->opt('SIGN-FEVER-01A', 2)]])->assertOk();

        $this->assertSame('urgent_today', $response->json('warnings.0.level'));
    }

    public function test_bad_follow_ups_shape_is_ignored(): void
    {
        $this->submit([$this->food()], 'x')->assertOk();
        $this->submit([$this->food()], [['id' => 'abc', 'answer' => 5], 'oops'])->assertStatus(409);
    }
}
