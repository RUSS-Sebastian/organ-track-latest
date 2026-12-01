<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * The single place that talks to OpenRouter.
 *
 * Key, URL, model and timeouts come from config/services.php ('openrouter').
 */
class OpenRouterClient
{
    /**
     * Send one user prompt and return the reply decoded as a JSON object.
     *
     * Returns null on any failure (missing key, HTTP error, missing content,
     * truncated or invalid JSON). Details are logged with $label as prefix.
     *
     * @param  int|null  $timeout  Seconds to wait for the reply; defaults to services.openrouter.timeout
     * @param  string|null  $model  Model id; defaults to services.openrouter.model
     */
    public function chatJson(string $prompt, string $label = 'OpenRouter', ?int $timeout = null, ?string $model = null): ?array
    {
        $config = config('services.openrouter');

        if (empty($config['api_key'])) {
            Log::error("{$label}: Missing OPENROUTER_API_KEY");
            return null;
        }

        try {
            Log::info("{$label}: Request started");

            $response = Http::timeout($timeout ?? $config['timeout'])
                ->connectTimeout($config['connect_timeout'])
                ->withToken($config['api_key'])
                ->post($config['url'], [
                    'model' => $model ?: $config['model'],
                    'messages' => [
                        ['role' => 'user', 'content' => $prompt],
                    ],
                ]);

            if ($response->failed()) {
                Log::error("{$label}: API request failed", [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                return null;
            }

            $content = $response->json('choices.0.message.content');

            if (!is_string($content)) {
                Log::error("{$label}: Missing AI content", [
                    'status' => $response->status(),
                    'finish_reason' => $this->safeScalar($response->json('choices.0.finish_reason')),
                ]);
                return null;
            }

            return $this->decode($content, $label);
        } catch (\Throwable $e) {
            Log::error("{$label}: Exception occurred", ['error' => $e->getMessage()]);
            return null;
        }
    }

    /** A short scalar for a log line; anything else (arrays, long text) becomes null. */
    private function safeScalar(mixed $value): ?string
    {
        return is_string($value) && strlen($value) <= 40 ? $value : null;
    }

    /**
     * Turn the model's text into an array: strip Markdown code fences and
     * control characters, reject output that was cut off, decode the JSON.
     */
    public function decode(string $raw, string $label = 'OpenRouter'): ?array
    {
        $raw = trim(preg_replace('/```json|```/', '', $raw));
        $raw = preg_replace('/[\x00-\x1F\x7F]/u', '', $raw) ?? '';

        if (!str_ends_with($raw, '}')) {
            Log::error("{$label}: Response truncated");
            return null;
        }

        $decoded = json_decode($raw, true);

        if (!is_array($decoded)) {
            Log::error("{$label}: Invalid JSON", [
                'json_error' => json_last_error_msg(),
                'length' => strlen($raw),
            ]);
            return null;
        }

        return $decoded;
    }
}
