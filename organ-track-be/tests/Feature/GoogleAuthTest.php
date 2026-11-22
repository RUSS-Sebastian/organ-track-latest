<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\GoogleProvider;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_users_can_have_a_google_id_and_no_password(): void
    {
        $user = User::factory()->create(['google_id' => 'g-1', 'password' => null]);
        $this->assertNull($user->fresh()->password);
        $this->assertSame('g-1', $user->fresh()->google_id);
    }

    public function test_google_id_is_unique(): void
    {
        User::factory()->create(['google_id' => 'g-1']);
        $this->expectException(\Illuminate\Database\QueryException::class);
        User::factory()->create(['google_id' => 'g-1']);
    }

    public function test_google_id_is_hidden_from_json(): void
    {
        $user = User::factory()->create(['google_id' => 'g-1']);
        $this->assertArrayNotHasKey('google_id', $user->toArray());
    }

    private function frontend(): string
    {
        return config('app.frontend_url');
    }

    private function realProviderConfig(): void
    {
        config(['services.google' => ['client_id' => 'cid', 'client_secret' => 'sec', 'redirect' => 'http://localhost/auth/google/callback']]);
    }

    private function mockGoogle(string $id = 'g-123', string $email = 'aye@gmail.com', bool $verified = true): void
    {
        $googleUser = (new SocialiteUser)->setRaw(['email_verified' => $verified])
            ->map(['id' => $id, 'name' => 'Aye Aye', 'email' => $email]);
        $provider = Mockery::mock(GoogleProvider::class);
        $provider->shouldReceive('enablePKCE')->andReturnSelf();
        $provider->shouldReceive('scopes')->andReturnSelf();
        $provider->shouldReceive('user')->andReturn($googleUser);
        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);
    }

    private function codeFrom($response): string
    {
        parse_str(parse_url($response->headers->get('Location'), PHP_URL_QUERY), $q);

        return $q['code'];
    }

    private function cached(string $code): mixed
    {
        return Cache::get('google_code:'.hash('sha256', $code));
    }

    public function test_redirect_sends_the_user_to_google_with_state_and_pkce(): void
    {
        $this->realProviderConfig();
        $res = $this->get('/auth/google/redirect?lang=my');
        $location = $res->headers->get('Location');
        $this->assertStringStartsWith('https://accounts.google.com/', $location);
        $this->assertStringContainsString('state=', $location);
        $this->assertStringContainsString('code_challenge=', $location);
        $this->assertStringContainsString('openid', urldecode($location));
        $this->assertSame('Bur', session('google_lang'));
    }

    public function test_cancel_at_google_redirects_cancelled(): void
    {
        Socialite::shouldReceive('driver')->never();
        $this->get('/auth/google/callback?error=access_denied')
            ->assertRedirect($this->frontend().'/login?google_error=cancelled&lang=en');
    }

    public function test_bad_state_redirects_expired(): void
    {
        $this->realProviderConfig();
        $this->withSession(['state' => 'good'])
            ->get('/auth/google/callback?state=bad&code=x')
            ->assertRedirect($this->frontend().'/login?google_error=expired&lang=en');
    }

    public function test_callback_without_session_state_redirects_expired(): void
    {
        $this->realProviderConfig();
        $this->get('/auth/google/callback?state=x&code=y')
            ->assertStatus(302)
            ->assertRedirect($this->frontend().'/login?google_error=expired&lang=en');
    }

    public function test_unexpected_failure_redirects_failed(): void
    {
        $provider = Mockery::mock(GoogleProvider::class);
        $provider->shouldReceive('enablePKCE')->andReturnSelf();
        $provider->shouldReceive('user')->andThrow(new \RuntimeException('secret detail'));
        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

        $res = $this->get('/auth/google/callback?state=x&code=y');
        $res->assertRedirect($this->frontend().'/login?google_error=failed&lang=en');
        $this->assertStringNotContainsString('secret', $res->headers->get('Location'));
    }

    public function test_unverified_google_email_redirects_unverified(): void
    {
        $this->mockGoogle(verified: false);
        $this->get('/auth/google/callback?state=x&code=y')
            ->assertRedirect($this->frontend().'/login?google_error=unverified&lang=en');
        $this->assertSame(0, User::count());
    }

    public function test_new_google_user_gets_a_code_and_no_database_row(): void
    {
        $this->mockGoogle('g-123', 'Aye@Gmail.com');
        $before = User::count();
        $res = $this->withSession(['google_lang' => 'Bur'])->get('/auth/google/callback?state=x&code=y');
        $this->assertStringStartsWith($this->frontend().'/auth/google/done?code=', $res->headers->get('Location'));
        $this->assertStringEndsWith('&lang=my', $res->headers->get('Location'));
        $this->assertSame($before, User::count());
        $this->assertSame(
            ['signup' => ['google_id' => 'g-123', 'name' => 'Aye Aye', 'email' => 'aye@gmail.com', 'language' => 'Bur']],
            $this->cached($this->codeFrom($res))
        );
    }

    public function test_known_google_id_logs_in_even_if_email_changed(): void
    {
        $user = User::factory()->create(['google_id' => 'g-123', 'email' => 'old@gmail.com', 'password' => null]);
        $this->mockGoogle('g-123', 'new@gmail.com');
        $res = $this->get('/auth/google/callback?state=x&code=y');
        $this->assertSame(['user_id' => $user->id, 'password_removed' => false], $this->cached($this->codeFrom($res)));
        $this->assertSame('old@gmail.com', $user->fresh()->email);
        $this->assertNull($user->fresh()->password);
    }

    public function test_existing_email_is_linked_password_removed_tokens_deleted(): void
    {
        $user = User::factory()->create(['email' => 'aye@gmail.com']);
        $user->createToken('a');
        $user->createToken('b');
        $this->mockGoogle('g-123', 'aye@gmail.com');
        $res = $this->get('/auth/google/callback?state=x&code=y');
        $fresh = $user->fresh();
        $this->assertSame('g-123', $fresh->google_id);
        $this->assertNull($fresh->password);
        $this->assertSame(0, $fresh->tokens()->count());
        $this->assertSame(['user_id' => $user->id, 'password_removed' => true], $this->cached($this->codeFrom($res)));
    }

    public function test_email_of_an_account_linked_to_another_google_id_is_not_relinked(): void
    {
        $user = User::factory()->create(['email' => 'aye@gmail.com', 'google_id' => 'g-old']);
        $oldHash = $user->password;
        $user->createToken('a');
        $this->mockGoogle('g-123', 'aye@gmail.com');
        $this->get('/auth/google/callback?state=x&code=y')
            ->assertRedirect($this->frontend().'/login?google_error=failed&lang=en');
        $fresh = $user->fresh();
        $this->assertSame('g-old', $fresh->google_id);
        $this->assertSame($oldHash, $fresh->password);
        $this->assertSame(1, $fresh->tokens()->count());
    }

    public function test_link_matches_email_case_insensitively(): void
    {
        $user = User::factory()->create(['email' => 'aye@gmail.com']);
        $this->mockGoogle('g-123', 'Aye@Gmail.com');
        $this->get('/auth/google/callback?state=x&code=y');
        $this->assertSame(1, User::count());
        $this->assertSame('g-123', $user->fresh()->google_id);
    }
}
