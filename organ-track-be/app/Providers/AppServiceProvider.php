<?php

namespace App\Providers;

use App\Services\FrontendUrl;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // One instance per request or queued job, so its sweep-option cache is shared but never goes stale in a long-running worker.
        $this->app->scoped(\App\Services\OpenSignService::class);
        $this->app->scoped(\App\Services\HabitLinks::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // The Google web routes are full-page browser visits: when the limit is hit, send the
        // user back to the login page with a message instead of Laravel's bare 429 page.
        RateLimiter::for('google-redirect', fn (Request $request) => Limit::perMinute(10)->by($request->ip())
            ->response(fn () => redirect()->away(
                FrontendUrl::googleError('failed', $request->query('lang') === 'my' ? 'my' : 'en')
            )));

        RateLimiter::for('google-callback', fn (Request $request) => Limit::perMinute(10)->by($request->ip())
            ->response(fn () => redirect()->away(FrontendUrl::googleError(
                'failed',
                $request->hasSession() && $request->session()->get('google_lang') === 'Bur' ? 'my' : 'en'
            ))));

        // Bound password-guessing attempts per authenticated account when changing passwords.
        RateLimiter::for('change-password', fn (Request $request) => Limit::perMinute(5)
            ->by($request->user()?->id ?? $request->ip()));

        RateLimiter::for('verification-resend', function (Request $request) {
            $rawEmail = $request->input('email');
            $email = is_string($rawEmail) ? Str::lower(trim($rawEmail)) : '';

            return [
                Limit::perMinute(3)->by($request->ip().'|'.$email),
                Limit::perMinute(15)->by($request->ip()),
            ];
        });

        RateLimiter::for('password-email', function (Request $request) {
            $rawEmail = $request->input('email');
            $email = is_string($rawEmail) ? Str::lower(trim($rawEmail)) : '';

            return [
                Limit::perMinute(3)->by($request->ip().'|'.$email),
                Limit::perMinute(15)->by($request->ip()),
            ];
        });

        // Bound token guessing on the reset endpoint.
        RateLimiter::for('password-reset', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));

        RateLimiter::for('verification-verify', fn (Request $request) => Limit::perMinute(15)
            ->by($request->ip())
            ->response(fn () => redirect()->away(
                FrontendUrl::to('/verify-email?status=failed'.($request->query('lang') === 'my' ? '&lang=my' : ''))
            )));
    }
}
