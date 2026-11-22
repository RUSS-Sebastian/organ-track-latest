<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Expired cache rows can hold Google names and emails (sign-in codes, signup tokens).
// The database store only drops a row when its key is read again, so sweep them daily.
Artisan::command('cache:prune-expired', function () {
    if (config('cache.default') !== 'database') {
        $this->info('The default cache store is not "database"; nothing to prune.');

        return;
    }

    $store = config('cache.stores.database');
    $deleted = DB::connection($store['connection'] ?? null)
        ->table($store['table'] ?? 'cache')
        ->where('expiration', '<', time())
        ->delete();

    $this->info("Deleted {$deleted} expired cache rows.");
})->purpose('Delete expired rows from the database cache table');

Schedule::command('sanctum:prune-expired --hours=24')->daily();
Schedule::command('cache:prune-expired')->daily()->when(fn () => config('cache.default') === 'database');
