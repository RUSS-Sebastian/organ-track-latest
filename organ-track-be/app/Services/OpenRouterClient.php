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
    /** Upstream status codes that merit an immediate retry on the fallback free router. */
    private const FALLBACK_STATUSES = [402, 404, 429, 503];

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

        $primaryModel = $model ?: $config['model'];
        $fallbackModel = is_string($config['fallback_model'] ?? null) ? trim($config['fallback_model']) : '';

        [$content, $status] = $this->requestModel($prompt, $primaryModel, $config, $timeout, $label);

        if ($content === null && $fallbackModel !== '' && $fallbackModel !== $primaryModel && in_array($status, self::FALLBACK_STATUSES, true)) {
            Log::warning("{$label}: Primary model unavailable, retrying fallback model", [
                'primary_status' => $status,
            ]);
            [$content] = $this->requestModel($prompt, $fallbackModel, $config, $timeout, "{$label} fallback");
        }

        if (! is_string($content)) {
            return null;
        }

        return $this->decode($content, $label);
    }

    /** @return array{0: ?string, 1: int} */
    private function requestModel(string $prompt, string $model, array $config, ?int $timeout, string $label): array
    {
        try {
            Log::info("{$label}: Request started");

            $response = Http::timeout($timeout ?? $config['timeout'])
                ->connectTimeout($config['connect_timeout'])
                ->withToken($config['api_key'])
                ->post($config['url'], [
                    'model' => $model,
                    'messages' => [
                        ['role' => 'user', 'content' => $prompt],
                    ],
                ]);

            if ($response->failed()) {
                Log::error("{$label}: API request failed", [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                return [null, $response->status()];
            }

            $content = $response->json('choices.0.message.content');

            if (! is_string($content)) {
                Log::error("{$label}: Missing AI content", [
                    'status' => $response->status(),
                    'finish_reason' => $this->safeScalar($response->json('choices.0.finish_reason')),
                ]);
                return [null, $response->status()];
            }

            return [$content, $response->status()];
        } catch (\Throwable $e) {
            Log::error("{$label}: Exception occurred", ['error' => $e->getMessage()]);
            return [null, 0];
        }
    }

    /** A short scalar for a log line; anything else (arrays, long text) becomes null. */
    private function safeScalar(mixed $value): ?string
    {
        return is_string($value) && strlen($value) <= 40 ? $value : null;
    }

    /**
     * Turn the model's text into an array: strip reasoning tags, Markdown code
     * fences and control characters, extract the JSON object if wrapped in prose,
     * reject output that was cut off, and decode.
     */
    public function decode(string $raw, string $label = 'OpenRouter'): ?array
    {
        $raw = preg_replace('/<think>.*?<\/think>/is', '', $raw) ?? $raw;
        $raw = trim(preg_replace('/```json|```/', '', $raw));
        $raw = preg_replace('/[\x00-\x1F\x7F]/u', '', $raw) ?? '';

        $start = strpos($raw, '{');
        $end = strrpos($raw, '}');

        if ($start === false || $end === false || $end <= $start) {
            Log::error("{$label}: Response truncated");
            return null;
        }

        $candidate = substr($raw, $start, $end - $start + 1);
        $decoded = json_decode($candidate, true);

        if (! is_array($decoded)) {
            Log::error("{$label}: Invalid JSON", [
                'json_error' => json_last_error_msg(),
                'length' => strlen($candidate),
            ]);
            return null;
        }

        return $decoded;
    }
}
