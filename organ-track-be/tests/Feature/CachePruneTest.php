<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class CachePruneTest extends TestCase
{
    use RefreshDatabase;

    public function test_expired_cache_rows_are_pruned_daily(): void
    {
        $this->artisan('schedule:list')->expectsOutputToContain('cache:prune-expired')->assertSuccessful();
    }

    public function test_prune_deletes_only_expired_rows_from_the_database_cache(): void
    {
        config(['cache.default' => 'database']);
        DB::table('cache')->insert([
            ['key' => 'old', 'value' => 'x', 'expiration' => time() - 10],
            ['key' => 'new', 'value' => 'x', 'expiration' => time() + 600],
        ]);

        $this->artisan('cache:prune-expired')->assertSuccessful();

        $this->assertSame(['new'], DB::table('cache')->pluck('key')->all());
    }

    public function test_prune_does_nothing_for_other_cache_stores(): void
    {
        config(['cache.default' => 'array']);
        DB::table('cache')->insert(['key' => 'old', 'value' => 'x', 'expiration' => time() - 10]);

        $this->artisan('cache:prune-expired')->assertSuccessful();

        $this->assertSame(1, DB::table('cache')->count());
    }

    public function test_cors_allows_the_frontend_url_without_a_trailing_slash(): void
    {
        $this->assertSame([rtrim(config('app.frontend_url'), '/')], config('cors.allowed_origins'));
    }
}
