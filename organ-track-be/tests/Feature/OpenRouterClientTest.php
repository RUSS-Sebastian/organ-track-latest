<?php

namespace Tests\Feature;

use App\Services\OpenRouterClient;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class OpenRouterClientTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.openrouter.api_key' => 'test-key',
            'services.openrouter.url' => 'https://openrouter.test/chat',
            'services.openrouter.model' => 'test/model',
        ]);
        Http::preventStrayRequests();
    }

    public function test_sends_the_prompt_with_the_configured_model_url_and_key(): void
    {
        $this->fakeReply('{"ok": true}');

        $result = app(OpenRouterClient::class)->chatJson('Hello');

        $this->assertSame(['ok' => true], $result);
        Http::assertSent(fn (Request $r) => $r->url() === 'https://openrouter.test/chat'
            && $r->hasHeader('Authorization', 'Bearer test-key')
            && $r['model'] === 'test/model'
            && $r['messages'] === [['role' => 'user', 'content' => 'Hello']]);
    }

    public function test_strips_markdown_fences_and_control_characters(): void
    {
        $this->fakeReply("```json\n{\"a\":\t1}\n```");

        $this->assertSame(['a' => 1], app(OpenRouterClient::class)->chatJson('x'));
    }

    public function test_returns_null_for_truncated_or_invalid_json(): void
    {
        $this->fakeReply('{"a": 1, "b": [');
        $this->assertNull(app(OpenRouterClient::class)->chatJson('x'));

        $this->fakeReply('{not json}');
        $this->assertNull(app(OpenRouterClient::class)->chatJson('x'));
    }

    public function test_returns_null_on_http_error_or_missing_content(): void
    {
        Http::fake(['*' => Http::response('Server error', 500)]);
        $this->assertNull(app(OpenRouterClient::class)->chatJson('x'));

        Http::fake(['*' => Http::response(['choices' => []])]);
        $this->assertNull(app(OpenRouterClient::class)->chatJson('x'));
    }

    public function test_returns_null_without_calling_the_api_when_no_key_is_set(): void
    {
        config(['services.openrouter.api_key' => null]);
        Http::fake();

        $this->assertNull(app(OpenRouterClient::class)->chatJson('x'));
        Http::assertNothingSent();
    }

    public function test_failure_logs_never_contain_the_reply_text(): void
    {
        $logged = [];
        \Illuminate\Support\Facades\Log::listen(function ($event) use (&$logged) {
            $logged[] = $event->message.json_encode($event->context);
        });

        $this->fakeReply('{MARKER-xyz not json}');
        $this->assertNull(app(OpenRouterClient::class)->chatJson('x'));

        Http::fake(['*' => Http::response(['choices' => [['message' => ['content' => ['MARKER-xyz']]]]])]);
        $this->assertNull(app(OpenRouterClient::class)->chatJson('x'));

        $this->assertNotEmpty($logged);
        $this->assertStringNotContainsString('MARKER-xyz', implode("
", $logged));
    }

    private function fakeReply(string $content): void
    {
        Http::fake(['*' => Http::response(['choices' => [['message' => ['content' => $content]]]])]);
    }
}
