<?php

namespace Tests\Feature;

use App\Models\AiReport;
use App\Models\HealthReport;
use App\Models\HealthReportOrgan;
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

    private function organRow(?User $owner = null, string $date = '2026-11-20'): HealthReportOrgan
    {
        $report = HealthReport::create([
            'user_id' => ($owner ?? $this->user)->id,
            'report_date' => $date,
            'status' => 'completed',
        ]);

        return HealthReportOrgan::create([
            'health_report_id' => $report->id,
            'organ_id' => 1,
            'ai_response' => [
                'name' => 'Heart',
                'score' => 80,
                'summary' => 'Your heart is doing well.',
                'positive_effects' => ['Walked daily', 'Drank water'],
                'negative_effects' => ['Too much salt'],
                'identified_conditions' => [],
                'recommendations' => ['Cut salt', 'Keep walking'],
            ],
        ]);
    }

    private function fakeAi(array $reply): void
    {
        Http::fake(['*' => Http::response(['choices' => [['message' => ['content' => json_encode($reply, JSON_UNESCAPED_UNICODE)]]]])]);
    }

    private function goodOrganReply(): array
    {
        return [
            'summary' => 'သင့်နှလုံး ကောင်းမွန်နေပါသည်။',
            'positive_effects' => ['နေ့တိုင်း လမ်းလျှောက်ခဲ့သည်', 'ရေသောက်ခဲ့သည်'],
            'negative_effects' => ['ဆားများလွန်းသည်'],
            'identified_conditions' => [],
            'recommendations' => ['ဆားလျှော့ပါ', 'ဆက်လက် လမ်းလျှောက်ပါ'],
        ];
    }

    public function test_organ_translation_is_saved_and_the_english_text_is_untouched(): void
    {
        $row = $this->organRow();
        $this->fakeAi($this->goodOrganReply());

        $this->postJson("/api/organ-report-specific/1/translate", ['date' => '2026-11-20'])
            ->assertOk()
            ->assertJsonPath('mm.summary', 'သင့်နှလုံး ကောင်းမွန်နေပါသည်။')
            ->assertJsonPath('mm.positiveHabits.1', 'ရေသောက်ခဲ့သည်')
            ->assertJsonPath('mm.conditions', []);

        $saved = $row->fresh()->ai_response;
        $this->assertSame('Your heart is doing well.', $saved['summary']);
        $this->assertSame(80, $saved['score']);
        $this->assertSame(['Cut salt', 'Keep walking'], $saved['recommendations']);
        $this->assertSame('ဆားလျှော့ပါ', $saved['mm']['recommendations'][0]);
        Http::assertSent(fn ($request) => str_contains($request['messages'][0]['content'], 'Your heart is doing well.'));
    }

    public function test_a_saved_translation_is_reused_and_returned_by_the_report_endpoint(): void
    {
        $this->organRow();
        $this->fakeAi($this->goodOrganReply());

        $this->getJson('/api/organ-report-specific/1?date=2026-11-20')
            ->assertOk()->assertJsonPath('translations.mm', null);

        $this->postJson('/api/organ-report-specific/1/translate', ['date' => '2026-11-20'])->assertOk();
        $this->postJson('/api/organ-report-specific/1/translate', ['date' => '2026-11-20'])->assertOk();
        Http::assertSentCount(1); // the second request used the saved copy

        $this->getJson('/api/organ-report-specific/1?date=2026-11-20')
            ->assertOk()
            ->assertJsonPath('translations.mm.summary', 'သင့်နှလုံး ကောင်းမွန်နေပါသည်။')
            ->assertJsonPath('summary', 'Your heart is doing well.');
    }

    public function test_a_wrong_number_of_items_is_rejected_and_nothing_is_saved(): void
    {
        $row = $this->organRow();
        $reply = $this->goodOrganReply();
        $reply['recommendations'] = ['ဆားလျှော့ပါ']; // one item missing
        $this->fakeAi($reply);

        $this->postJson('/api/organ-report-specific/1/translate', ['date' => '2026-11-20'])
            ->assertStatus(502)
            ->assertJsonPath('message', 'Translation is not available right now.');

        $this->assertArrayNotHasKey('mm', $row->fresh()->ai_response);
    }

    public function test_text_that_is_not_burmese_is_rejected_even_with_the_right_shape(): void
    {
        $row = $this->organRow();
        // What a model that cannot write Burmese really returned: right JSON shape, no Burmese.
        $this->fakeAi([
            'summary' => 'ಿಮ್ಮ Riga Burmese:>$>...',
            'positive_effects' => [' Burmese:>$>...', ' Burmese:>$>...'],
            'negative_effects' => [' Burmese:>$>...'],
            'identified_conditions' => [],
            'recommendations' => [' Burmese:>$>...', ' Burmese:>$>... 30 Burmese:>$>...'],
        ]);

        $this->postJson('/api/organ-report-specific/1/translate', ['date' => '2026-11-20'])->assertStatus(502);
        $this->assertArrayNotHasKey('mm', $row->fresh()->ai_response);
    }

    public function test_burmese_with_an_english_term_in_brackets_is_accepted(): void
    {
        $this->organRow();
        $reply = $this->goodOrganReply();
        $reply['identified_conditions'] = [];
        $reply['negative_effects'] = ['ဆားများလွန်းသည် (sodium)'];
        $this->fakeAi($reply);

        $this->postJson('/api/organ-report-specific/1/translate', ['date' => '2026-11-20'])
            ->assertOk()
            ->assertJsonPath('mm.negativeHabits.0', 'ဆားများလွန်းသည် (sodium)');
    }

    public function test_the_translation_model_setting_is_used_for_translation(): void
    {
        config(['services.openrouter.translation_model' => 'some/translation-model']);
        $this->organRow();
        $this->fakeAi($this->goodOrganReply());

        $this->postJson('/api/organ-report-specific/1/translate', ['date' => '2026-11-20'])->assertOk();

        Http::assertSent(fn ($request) => $request['model'] === 'some/translation-model');
    }

    public function test_an_ai_failure_saves_nothing_so_the_user_can_retry(): void
    {
        $row = $this->organRow();
        Http::fake(['*' => Http::sequence()
            ->push('Server error', 500)
            ->push(['choices' => [['message' => ['content' => json_encode($this->goodOrganReply(), JSON_UNESCAPED_UNICODE)]]]])]);

        $this->postJson('/api/organ-report-specific/1/translate', ['date' => '2026-11-20'])->assertStatus(502);
        $this->assertArrayNotHasKey('mm', $row->fresh()->ai_response);

        $this->postJson('/api/organ-report-specific/1/translate', ['date' => '2026-11-20'])->assertOk();
    }

    public function test_other_users_reports_cannot_be_translated(): void
    {
        $this->organRow(User::factory()->create());
        $this->postJson('/api/organ-report-specific/1/translate', ['date' => '2026-11-20'])->assertNotFound();

        $theirs = AiReport::create(['user_id' => User::factory()->create()->id, 'answered_date' => now(), 'ai_response' => ['risk_level' => 'Good']]);
        $this->postJson("/api/ai-report/{$theirs->id}/translate")->assertNotFound();
        Http::assertNothingSent();
    }

    public function test_the_date_is_required(): void
    {
        $this->organRow();
        $this->postJson('/api/organ-report-specific/1/translate', [])->assertStatus(422);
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
