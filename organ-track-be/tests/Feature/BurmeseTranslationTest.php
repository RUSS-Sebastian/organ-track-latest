<?php

namespace Tests\Feature;

use App\Models\AiReport;
use App\Models\User;
use Database\Seeders\OrganSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BurmeseTranslationTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(OrganSeeder::class);
        config(['services.openrouter.api_key' => 'test-key']);
        Http::preventStrayRequests();

        $this->user = User::factory()->create();
        Sanctum::actingAs($this->user);
    }

    private function fakeAi(array $reply): void
    {
        Http::fake(['*' => Http::response(['choices' => [['message' => ['content' => json_encode($reply, JSON_UNESCAPED_UNICODE)]]]])]);
    }

    public function test_other_users_reports_cannot_be_translated(): void
    {
        $theirs = AiReport::create(['user_id' => User::factory()->create()->id, 'answered_date' => now(), 'ai_response' => ['risk_level' => 'Good']]);
        $this->postJson("/api/ai-report/{$theirs->id}/translate")->assertNotFound();
        Http::assertNothingSent();
    }

    public function test_symptom_report_translation_is_saved_and_shown_by_the_report_endpoint(): void
    {
        $report = AiReport::create([
            'user_id' => $this->user->id,
            'answered_date' => now(),
            'report_name' => 'Track - 1',
            'ai_response' => [
                'risk_level' => 'Moderate',
                'possible_indicators' => ['Mild indigestion'],
                'immediate_recommendations' => ['Eat smaller meals', 'Sip water'],
                'lifestyle_adjustments' => ['Regular meal times'],
                'seek_medical_help_if' => ['Pain lasts for days'],
            ],
        ]);
        $this->fakeAi([
            'possible_indicators' => ['အစာမကျေခြင်း အနည်းငယ်'],
            'immediate_recommendations' => ['အစာကို အနည်းငယ်စီ စားပါ', 'ရေ သောက်ပါ'],
            'lifestyle_adjustments' => ['အစာစားချိန် မှန်ပါ'],
            'seek_medical_help_if' => ['နာကျင်မှု ရက်ပေါင်းများစွာ ကြာပါက'],
        ]);

        $this->getJson("/api/ai-report/{$report->id}")->assertOk()->assertJsonPath('translations.mm', null);

        $this->postJson("/api/ai-report/{$report->id}/translate")
            ->assertOk()
            ->assertJsonPath('mm.immediateRecommendations.1', 'ရေ သောက်ပါ');

        $this->getJson("/api/ai-report/{$report->id}")
            ->assertOk()
            ->assertJsonPath('riskLevel', 'Moderate')
            ->assertJsonPath('immediateRecommendations.0', 'Eat smaller meals')
            ->assertJsonPath('translations.mm.seekMedical.0', 'နာကျင်မှု ရက်ပေါင်းများစွာ ကြာပါက');
    }

    public function test_a_report_with_no_text_is_not_sent_to_the_ai(): void
    {
        $report = AiReport::create(['user_id' => $this->user->id, 'answered_date' => now(), 'ai_response' => []]);

        $this->postJson("/api/ai-report/{$report->id}/translate")
            ->assertOk()
            ->assertJsonPath('mm.indicators', []);
        Http::assertNothingSent();
    }
}
