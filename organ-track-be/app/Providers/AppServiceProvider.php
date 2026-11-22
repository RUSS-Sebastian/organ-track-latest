<?php

namespace App\Providers;

use App\Services\FrontendUrl;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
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
    }
}
