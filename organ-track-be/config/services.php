<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'brevo' => [
        'key' => env('BREVO_API_KEY'),
        'endpoint' => env('BREVO_ENDPOINT', 'https://api.brevo.com/v3/smtp/email'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    // Used by App\Services\OpenRouterClient. Read with config(), never env(),
    // so the values keep working after `php artisan config:cache`.
    'openrouter' => [
        'api_key' => env('OPENROUTER_API_KEY'),
        'url' => env('OPENROUTER_URL', 'https://openrouter.ai/api/v1/chat/completions'),
        'model' => env('OPENROUTER_MODEL', 'google/gemma-4-26b-a4b-it:free'),
        // Model for Burmese translation (AiTranslationService). Many models are weak at Burmese,
        // so it can differ from the scoring model. Empty = use the model above.
        'translation_model' => env('OPENROUTER_TRANSLATION_MODEL') ?: env('OPENROUTER_MODEL', 'google/gemma-4-26b-a4b-it:free'),
        // Free-router fallback tried automatically if the primary model hits 402/404/429/503.
        'fallback_model' => env('OPENROUTER_FALLBACK_MODEL', 'openrouter/free'),
        // Seconds to wait for a reply. Keep below GenerateDailyHealthReportJob::$timeout.
        'timeout' => (int) env('OPENROUTER_TIMEOUT', 240),
        'connect_timeout' => (int) env('OPENROUTER_CONNECT_TIMEOUT', 30),
    ],

    // Google sign-in (Laravel Socialite). Read with config(), never env().
    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'redirect' => env('GOOGLE_REDIRECT_URI', 'http://localhost:8000/auth/google/callback'),
    ],

];
