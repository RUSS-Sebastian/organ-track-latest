<?php

namespace Tests\Feature;

use App\Models\OpenSign;
use App\Models\Question;
use App\Models\User;
use App\Services\CheckInAnswerParser;
use App\Services\OpenSignService;
use Carbon\CarbonImmutable;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OpenSignServiceTest extends TestCase
{
    use RefreshDatabase;

    private OpenSignService $service;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        $this->service = app(OpenSignService::class);
        $this->user = User::factory()->create(['gender' => 'female']);
    }

    private function warning(int $optionNo, string $level): array
    {
        return ['code' => 'SIGN-SCREEN-01', 'option_no' => $optionNo, 'level' => $level];
    }

    private function sign(string $code, string $status, string $opened, ?string $lastAsked = null, ?string $feverEnded = null, ?User $user = null): OpenSign
    {
        return OpenSign::create([
            'user_id' => ($user ?? $this->user)->id, 'sign_code' => $code, 'status' => $status,
            'opened_on' => $opened, 'last_asked_on' => $lastAsked, 'fever_ended_on' => $feverEnded,
        ]);
    }

    public function test_serious_warning_opens_one_row(): void
    {
        $this->service->openFromWarnings($this->user, [$this->warning(14, 'urgent_today')], '2027-01-11');
        $this->service->openFromWarnings($this->user, [$this->warning(14, 'urgent_today')], '2027-01-11');

        $rows = OpenSign::all();
        $this->assertCount(1, $rows);
        $this->assertSame('SIGN-SCREEN-01#14', $rows[0]->sign_code);
        $this->assertSame('active', $rows[0]->status);
        $this->assertSame('2027-01-11', $rows[0]->opened_on->toDateString());
        $this->assertSame('2027-01-11', $rows[0]->last_asked_on->toDateString());
    }

    public function test_low_levels_and_other_questions_open_nothing(): void
    {
        $this->service->openFromWarnings($this->user, [
            $this->warning(8, 'within_2_weeks'),
            ['code' => 'SIGN-FEVER-01B', 'option_no' => 1, 'level' => 'emergency_now'],
        ], '2027-01-11');

        $this->assertSame(0, OpenSign::count());
    }

    public function test_fever_option_opens_a_fever_watch_and_no_serious_row(): void
    {
        $this->service->openFromWarnings($this->user, [$this->warning(25, 'urgent_today')], '2027-01-11');

        $this->assertSame(['SIGN-FEVER-01' => 'fever_watch'], OpenSign::pluck('status', 'sign_code')->all());
    }

    public function test_ticking_fever_again_clears_the_end_and_adds_no_row(): void
    {
        $this->sign('SIGN-FEVER-01', 'fever_watch', '2027-01-05', '2027-01-09', '2027-01-09');

        $this->service->openFromWarnings($this->user, [$this->warning(25, 'urgent_today')], '2027-01-11');

        $this->assertSame(1, OpenSign::count());
        $this->assertNull(OpenSign::first()->fever_ended_on);
    }

    public function test_fever_after_resolution_opens_a_new_row(): void
    {
        $this->sign('SIGN-FEVER-01', 'resolved', '2027-01-01', '2027-01-05', '2027-01-04');

        $this->service->openFromWarnings($this->user, [$this->warning(25, 'urgent_today')], '2027-01-20');

        $this->assertSame(2, OpenSign::count());
        $this->assertSame(1, OpenSign::open()->count());
    }

    public function test_serious_sign_is_due_the_day_after_not_the_same_day(): void
    {
        $this->service->openFromWarnings($this->user, [$this->warning(14, 'urgent_today')], '2027-01-11');

        $this->assertCount(0, $this->service->dueFor($this->user, CarbonImmutable::parse('2027-01-11'))['signs']);
        $this->assertCount(1, $this->service->dueFor($this->user, CarbonImmutable::parse('2027-01-12'))['signs']);
    }

    public function test_went_away_keeps_it_open_and_saw_doctor_closes_it(): void
    {
        $sign = $this->sign('SIGN-SCREEN-01#14', 'active', '2027-01-11', '2027-01-11');

        $this->service->applyFollowUps($this->user, [['id' => $sign->id, 'answer' => 'went_away']], '2027-01-12');
        $this->assertSame('active', $sign->fresh()->status);
        $this->assertSame('2027-01-12', $sign->fresh()->last_asked_on->toDateString());

        $this->service->applyFollowUps($this->user, [['id' => $sign->id, 'answer' => 'saw_doctor']], '2027-01-13');
        $this->assertSame('clinic_seen', $sign->fresh()->status);
        $this->assertSame('2027-01-13', $sign->fresh()->resolved_on->toDateString());
        $this->assertCount(0, $this->service->dueFor($this->user, CarbonImmutable::parse('2027-01-20'))['signs']);
    }

    public function test_still_there_returns_the_signs_own_warning(): void
    {
        $sign = $this->sign('SIGN-SCREEN-01#14', 'active', '2027-01-11', '2027-01-11');
        $optionText = Question::where('code', 'SIGN-SCREEN-01')->first()->options()->where('option_no', 14)->value('option_text_en');

        $warnings = $this->service->applyFollowUps($this->user, [['id' => $sign->id, 'answer' => 'still_there']], '2027-01-12');

        $this->assertCount(1, $warnings);
        $this->assertSame('urgent_today', $warnings[0]['level']);
        $this->assertSame($optionText, $warnings[0]['sign_en']);
        $this->assertTrue($warnings[0]['still_there']);
        $this->assertSame('active', $sign->fresh()->status);
    }

    public function test_other_users_sign_and_bad_input_are_ignored(): void
    {
        $other = User::factory()->create();
        $theirs = $this->sign('SIGN-SCREEN-01#14', 'active', '2027-01-11', '2027-01-11', null, $other);
        $mine = $this->sign('SIGN-SCREEN-01#5', 'active', '2027-01-11', '2027-01-11');

        $this->service->applyFollowUps($this->user, [['id' => $theirs->id, 'answer' => 'saw_doctor']], '2027-01-12');
        $this->service->applyFollowUps($this->user, [['id' => $mine->id, 'answer' => 'maybe']], '2027-01-12');
        $this->service->applyFollowUps($this->user, 'x', '2027-01-12');
        $this->service->applyFollowUps($this->user, [['id' => 'abc'], 'nonsense', ['answer' => 'saw_doctor']], '2027-01-12');

        $this->assertSame('active', $theirs->fresh()->status);
        $this->assertSame('active', $mine->fresh()->status);
        $this->assertSame('2027-01-11', $mine->fresh()->last_asked_on->toDateString());
    }

    public function test_fever_window_runs_three_days_after_the_end(): void
    {
        $fever = $this->sign('SIGN-FEVER-01', 'fever_watch', '2027-01-05', '2027-01-09', '2027-01-10');

        foreach (['2027-01-11', '2027-01-12', '2027-01-13'] as $day) {
            $fever->update(['last_asked_on' => CarbonImmutable::parse($day)->subDay()->toDateString()]);
            $this->assertTrue($this->service->dueFor($this->user, CarbonImmutable::parse($day))['fever'], $day);
        }

        $fever->update(['last_asked_on' => '2027-01-13']);
        $this->assertFalse($this->service->dueFor($this->user, CarbonImmutable::parse('2027-01-14'))['fever']);
        $this->assertSame('fever_watch', $fever->fresh()->status, 'reading never closes the watch');

        $this->service->resolveExpired($this->user, '2027-01-14');
        $this->assertSame('resolved', $fever->fresh()->status);
        $this->assertSame('2027-01-14', $fever->fresh()->resolved_on->toDateString());
    }

    public function test_fever_without_an_end_date_is_due_every_day_and_not_twice_in_one_day(): void
    {
        $this->sign('SIGN-FEVER-01', 'fever_watch', '2027-01-05', '2027-01-11');

        $this->assertFalse($this->service->dueFor($this->user, CarbonImmutable::parse('2027-01-11'))['fever']);
        $this->assertTrue($this->service->dueFor($this->user, CarbonImmutable::parse('2027-02-20'))['fever']);
    }

    public function test_fever_answer_a3_sets_the_end_and_a2_clears_it(): void
    {
        $fever = $this->sign('SIGN-FEVER-01', 'fever_watch', '2027-01-05', '2027-01-11');

        $this->service->recordFeverAnswers($this->user, ['SIGN-FEVER-01A' => [3]], '2027-01-12');
        $this->assertSame('2027-01-12', $fever->fresh()->fever_ended_on->toDateString());
        $this->assertSame('2027-01-12', $fever->fresh()->last_asked_on->toDateString());

        $this->service->recordFeverAnswers($this->user, ['SIGN-FEVER-01A' => [2]], '2027-01-13');
        $this->assertNull($fever->fresh()->fever_ended_on);
    }

    public function test_answering_only_part_b_still_marks_asked(): void
    {
        $fever = $this->sign('SIGN-FEVER-01', 'fever_watch', '2027-01-05', '2027-01-11', '2027-01-11');

        $this->service->recordFeverAnswers($this->user, ['SIGN-FEVER-01B' => [11]], '2027-01-12');

        $this->assertSame('2027-01-12', $fever->fresh()->last_asked_on->toDateString());
        $this->assertSame('2027-01-11', $fever->fresh()->fever_ended_on->toDateString());
    }

    public function test_no_answers_change_nothing(): void
    {
        $fever = $this->sign('SIGN-FEVER-01', 'fever_watch', '2027-01-05', '2027-01-11');

        $this->service->recordFeverAnswers($this->user, ['SIGN-SCREEN-01' => [5]], '2027-01-12');

        $this->assertSame('2027-01-11', $fever->fresh()->last_asked_on->toDateString());
    }

    public function test_parser_reports_chosen_option_numbers_by_code(): void
    {
        $sweep = Question::where('code', 'SIGN-SCREEN-01')->first();
        $ids = $sweep->options()->whereIn('option_no', [5, 14])->pluck('id')->all();

        $parsed = app(CheckInAnswerParser::class)->parse([['question_id' => $sweep->id, 'option_ids' => $ids]], 'female', $this->user->id, '2027-01-11 10:00:00');

        $chosen = $parsed->chosen['SIGN-SCREEN-01'];
        sort($chosen);
        $this->assertSame([5, 14], $chosen);
    }

    public function test_sign_text_names_the_sweep_option_and_flags_private_ones(): void
    {
        $plain = $this->sign('SIGN-SCREEN-01#14', 'active', '2027-01-11');
        $private = $this->sign('SIGN-SCREEN-01#30', 'active', '2027-01-11');

        $this->assertNotSame('', $this->service->signText($plain)['en']);
        $this->assertFalse($this->service->signText($plain)['sensitive']);
        $this->assertTrue($this->service->signText($private)['sensitive']);
    }

    public function test_due_for_never_writes(): void
    {
        $fever = $this->sign('SIGN-FEVER-01', 'fever_watch', '2027-01-05', '2027-01-10', '2027-01-10');

        $this->assertFalse($this->service->dueFor($this->user, CarbonImmutable::parse('2027-01-20'))['fever']);

        $this->assertSame('fever_watch', $fever->fresh()->status, 'a read must not close the watch');
        $this->assertTrue($this->service->dueFor($this->user, CarbonImmutable::parse('2027-01-11'))['fever']);
    }

    public function test_resolve_expired_closes_a_watch_past_its_window(): void
    {
        $over = $this->sign('SIGN-FEVER-01', 'fever_watch', '2027-01-05', '2027-01-13', '2027-01-10');

        $this->service->resolveExpired($this->user, '2027-01-14');

        $this->assertSame('resolved', $over->fresh()->status);
        $this->assertSame('2027-01-14', $over->fresh()->resolved_on->toDateString());
    }

    public function test_resolve_expired_leaves_a_watch_inside_its_window(): void
    {
        $fever = $this->sign('SIGN-FEVER-01', 'fever_watch', '2027-01-05', '2027-01-12', '2027-01-10');

        $this->service->resolveExpired($this->user, '2027-01-13');

        $this->assertSame('fever_watch', $fever->fresh()->status);
    }

    public function test_a_serious_fever_answer_clears_the_end_date(): void
    {
        $fever = $this->sign('SIGN-FEVER-01', 'fever_watch', '2027-01-05', '2027-01-12', '2027-01-10');

        $this->service->recordFeverAnswers($this->user, ['SIGN-FEVER-01A' => [3], 'SIGN-FEVER-01B' => [4]], '2027-01-13', [
            ['code' => 'SIGN-FEVER-01B', 'option_no' => 4, 'level' => 'emergency_now'],
        ]);

        $this->assertNull($fever->fresh()->fever_ended_on);
    }

    public function test_sign_text_has_a_fallback_when_the_option_is_missing(): void
    {
        $sign = $this->sign('SIGN-SCREEN-01#999', 'active', '2027-01-11');

        $text = $this->service->signText($sign);

        $this->assertNotSame('', $text['en']);
        $this->assertNotSame('', $text['mm']);
    }

    public function test_sign_texts_for_several_signs_cost_a_fixed_number_of_queries(): void
    {
        $signs = collect([4, 5, 6, 7, 8])->map(fn ($n) => $this->sign("SIGN-SCREEN-01#{$n}", 'active', '2027-01-11'));

        \Illuminate\Support\Facades\DB::enableQueryLog();
        $resolved = \App\Http\Resources\OpenSignResource::collection($signs)->resolve(request());
        $queries = count(\Illuminate\Support\Facades\DB::getQueryLog());
        \Illuminate\Support\Facades\DB::disableQueryLog();

        $this->assertCount(5, $resolved);
        $this->assertLessThanOrEqual(3, $queries, 'the sweep lookup must be shared between signs');
    }
}
