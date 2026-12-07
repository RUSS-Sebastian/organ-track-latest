<?php

namespace Tests\Feature;

use App\Jobs\GenerateDailyHealthReportJob;
use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
use App\Models\OrganScoreHistory;
use App\Models\Question;
use App\Models\User;
use App\Models\UserAnswer;
use App\Services\AiReportService;
use App\Services\HabitBuildUpService;
use Database\Seeders\CheckInQuestionSeeder;
use Database\Seeders\OrganSeeder;
use Database\Seeders\QuestionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class GenerateDailyHealthReportJobTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed([OrganSeeder::class, QuestionSeeder::class, CheckInQuestionSeeder::class]);
        config(['services.openrouter.api_key' => 'test-key']);
        Http::preventStrayRequests();
        $this->user = User::factory()->create(['gender' => 'female']);
    }

    private function report(array $params = []): HealthReport
    {
        UserAnswer::create([
            'user_id' => $this->user->id,
            'question_id' => Question::where('code', 'ACT-ALC-01')->value('id'),
            'answered_date' => '2027-01-31',
            'answer_value' => '3',
            'answer_status' => 'answered',
        ]);

        return HealthReport::create([
            'user_id' => $this->user->id, 'report_date' => '2027-01-31', 'status' => 'pending',
            'job_params' => json_encode($params + ['formattedQA' => 'Q1', 'prevScores' => [], 'genderOrgan' => 'Uterus']),
        ]);
    }

    private function run_(HealthReport $report): GenerateDailyHealthReportJob
    {
        $job = new GenerateDailyHealthReportJob($report->id, 'Q1', [], 'Uterus');
        $job->handle(app(AiReportService::class), app(HabitBuildUpService::class));

        return $job;
    }

    private function fakeAi(mixed $content): void
    {
        Http::fake(['*' => Http::response(['choices' => [['message' => [
            'content' => is_string($content) ? $content : json_encode($content, JSON_UNESCAPED_UNICODE),
        ]]]])]);
    }

    public function test_the_note_column_exists(): void
    {
        $this->assertTrue(Schema::hasColumn('health_reports', 'note'));
    }

    public function test_it_saves_the_note_and_no_scores(): void
    {
        $report = $this->report(['warning' => 'urgent_today']);
        $this->fakeAi(['en' => 'Thank you for checking in.', 'mm' => 'ကျေးဇူးတင်ပါတယ်။']);

        $this->run_($report);

        $report->refresh();
        $this->assertSame('completed', $report->status);
        $this->assertSame(['en' => 'Thank you for checking in.', 'mm' => 'ကျေးဇူးတင်ပါတယ်။'], $report->note);
        $this->assertSame(0, HealthReportOrgan::count());
        $this->assertSame(0, OrganScoreHistory::count());

        $prompt = Http::recorded()[0][0]['messages'][0]['content'];
        $this->assertStringContainsString('Alcohol', $prompt);
        $this->assertStringContainsString('urgent_today', $prompt);
    }

    public function test_a_second_run_of_a_completed_report_does_nothing(): void
    {
        $report = $this->report();
        $report->update(['status' => 'completed']);
        Http::fake();

        $this->run_($report);

        Http::assertNothingSent();
    }

    public function test_a_malformed_reply_fails_the_attempt(): void
    {
        $report = $this->report();
        $this->fakeAi(['en' => 'Only English']);

        $this->expectException(\Exception::class);

        $this->run_($report);
    }

    public function test_after_the_last_attempt_the_report_completes_without_a_note(): void
    {
        $report = $this->report();

        (new GenerateDailyHealthReportJob($report->id, 'Q1', [], 'Uterus'))->failed(new \Exception('AI down'));

        $report->refresh();
        $this->assertSame('completed', $report->status);
        $this->assertNull($report->note);
    }

    public function test_a_note_about_drinking_water_is_dropped(): void
    {
        foreach ([
            ['en' => 'Drink more water today.', 'mm' => 'ကောင်းပါတယ်။'],
            ['en' => 'Keep going.', 'mm' => 'ရေများများ သောက်ပါ။'],
        ] as $reply) {
            $this->user = User::factory()->create(['gender' => 'female']);
            $report = $this->report();
            $this->fakeAi($reply);

            $this->run_($report);

            $this->assertSame('completed', $report->fresh()->status);
            $this->assertNull($report->fresh()->note, $reply['en']);
        }
    }

    public function test_other_ways_of_saying_drink_water_are_dropped_too(): void
    {
        foreach ([
            ['en' => 'Take more fluids today.', 'mm' => 'ကောင်းပါတယ်။'],
            ['en' => 'Stay hydrated.', 'mm' => 'ကောင်းပါတယ်။'],
            ['en' => 'Keep going.', 'mm' => 'ရေ ပိုသောက်ပါ။'],
            ['en' => 'Keep going.', 'mm' => 'ရေလုံလောက်အောင် သောက်ပါ။'],
        ] as $reply) {
            $this->user = User::factory()->create(['gender' => 'female']);
            $report = $this->report();
            $this->fakeAi($reply);

            $this->run_($report);

            $this->assertNull($report->fresh()->note, $reply['en'].' / '.$reply['mm']);
        }
    }

    public function test_burmese_words_that_only_look_like_water_are_kept(): void
    {
        foreach ([
            'ကျန်းမာရေးအတွက် အရက်သောက်ခြင်းကို လျှော့ပါ။',
            'အရေပြားအတွက် ဆေးလိပ်သောက်ခြင်းကို လျှော့ပါ။',
        ] as $mm) {
            $this->user = User::factory()->create(['gender' => 'female']);
            $report = $this->report();
            $this->fakeAi(['en' => 'Keep going.', 'mm' => $mm]);

            $this->run_($report);

            $this->assertNotNull($report->fresh()->note, $mm);
        }
    }

    public function test_report_status_includes_the_note(): void
    {
        $report = $this->report();
        $report->update(['status' => 'completed', 'note' => ['en' => 'Hello', 'mm' => 'မင်္ဂလာပါ']]);
        Sanctum::actingAs($this->user);

        $this->getJson("/api/report-status/{$report->id}")->assertOk()->assertJsonPath('note.en', 'Hello');
    }
}
