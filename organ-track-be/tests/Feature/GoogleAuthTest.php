<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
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

    private const NONCE = 'browser-secret-nonce';

    private function frontend(): string
    {
        return rtrim(config('app.frontend_url'), '/');
    }

    private function nonceHash(): string
    {
        return hash('sha256', self::NONCE);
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
        $provider->shouldReceive('enablePKCE')->once()->andReturnSelf();
        $provider->shouldReceive('user')->once()->andReturn($googleUser);
        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);
    }

    /** The callback as Google calls it, in the browser that started sign-in. */
    private function googleCallback(string $lang = 'Eng', string $query = 'state=x&code=y')
    {
        return $this->withSession(['google_nonce' => $this->nonceHash(), 'google_lang' => $lang])
            ->get('/auth/google/callback?'.$query);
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
        $res = $this->get('/auth/google/redirect?lang=my&nonce='.$this->nonceHash());
        $location = $res->headers->get('Location');
        $this->assertStringStartsWith('https://accounts.google.com/', $location);
        $this->assertStringContainsString('state=', $location);
        $this->assertStringContainsString('code_challenge=', $location);
        $this->assertStringContainsString('openid', urldecode($location));
        $this->assertSame('Bur', session('google_lang'));
        $this->assertSame($this->nonceHash(), session('google_nonce'));
    }

    public function test_redirect_without_a_nonce_fails(): void
    {
        $this->realProviderConfig();
        $this->get('/auth/google/redirect?lang=my')
            ->assertRedirect($this->frontend().'/login?google_error=failed&lang=my');
        $this->assertNull(session('google_nonce'));
    }

    public function test_redirect_with_a_malformed_nonce_fails(): void
    {
        $this->realProviderConfig();
        foreach (['abc', strtoupper($this->nonceHash()), $this->nonceHash().'0', str_repeat('g', 64)] as $bad) {
            $this->get('/auth/google/redirect?lang=en&nonce='.$bad)
                ->assertRedirect($this->frontend().'/login?google_error=failed&lang=en');
        }
        $this->assertNull(session('google_nonce'));
    }

    public function test_redirect_without_google_config_logs_a_warning_and_fails(): void
    {
        config(['services.google' => ['client_id' => '', 'client_secret' => '', 'redirect' => 'http://localhost/auth/google/callback']]);
        Log::shouldReceive('warning')->once();
        Socialite::shouldReceive('driver')->never();
        $this->get('/auth/google/redirect?lang=en&nonce='.$this->nonceHash())
            ->assertRedirect($this->frontend().'/login?google_error=failed&lang=en');
    }

    public function test_redirect_moves_to_the_callback_host_first(): void
    {
        config(['services.google' => ['client_id' => 'cid', 'client_secret' => 'sec', 'redirect' => 'http://localhost:8000/auth/google/callback']]);
        $query = 'lang=my&nonce='.$this->nonceHash();
        $this->get('http://127.0.0.1:8000/auth/google/redirect?'.$query)
            ->assertRedirect('http://localhost:8000/auth/google/redirect?'.$query);
        $this->assertNull(session('google_nonce'));

        $this->get('http://localhost:8000/auth/google/redirect?'.$query)
            ->assertRedirectContains('https://accounts.google.com/');
    }

    public function test_frontend_url_with_a_trailing_slash_is_trimmed(): void
    {
        config(['app.frontend_url' => 'https://organtrack.example/']);
        $this->get('/auth/google/callback?error=access_denied')
            ->assertRedirect('https://organtrack.example/login?google_error=cancelled&lang=en');
    }

    public function test_cancel_at_google_redirects_cancelled(): void
    {
        Socialite::shouldReceive('driver')->never();
        $this->get('/auth/google/callback?error=access_denied')
            ->assertRedirect($this->frontend().'/login?google_error=cancelled&lang=en');
    }

    public function test_other_google_errors_redirect_failed(): void
    {
        Socialite::shouldReceive('driver')->never();
        $this->googleCallback('Bur', 'error=server_error')
            ->assertRedirect($this->frontend().'/login?google_error=failed&lang=my');
    }

    public function test_bad_state_redirects_expired(): void
    {
        $this->realProviderConfig();
        $this->withSession(['state' => 'good', 'google_nonce' => $this->nonceHash()])
            ->get('/auth/google/callback?state=bad&code=x')
            ->assertRedirect($this->frontend().'/login?google_error=expired&lang=en');
    }

    public function test_callback_without_session_state_redirects_expired(): void
    {
        $this->realProviderConfig();
        // A nonce but no Socialite state in the session: Socialite's own state check must fail.
        $this->withSession(['google_nonce' => $this->nonceHash()])->get('/auth/google/callback?state=x&code=y')
            ->assertStatus(302)
            ->assertRedirect($this->frontend().'/login?google_error=expired&lang=en');
        $this->get('/auth/google/callback?state=x&code=y')
            ->assertStatus(302)
            ->assertRedirect($this->frontend().'/login?google_error=expired&lang=en');
    }

    public function test_callback_without_a_nonce_in_the_session_redirects_expired(): void
    {
        Socialite::shouldReceive('driver')->never();
        $this->withSession(['google_lang' => 'Eng'])->get('/auth/google/callback?state=x&code=y')
            ->assertRedirect($this->frontend().'/login?google_error=expired&lang=en');
    }

    public function test_unexpected_failure_redirects_failed(): void
    {
        $provider = Mockery::mock(GoogleProvider::class);
        $provider->shouldReceive('enablePKCE')->andReturnSelf();
        $provider->shouldReceive('user')->andThrow(new \RuntimeException('secret detail'));
        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);

        $res = $this->googleCallback();
        $res->assertRedirect($this->frontend().'/login?google_error=failed&lang=en');
        $this->assertStringNotContainsString('secret', $res->headers->get('Location'));
    }

    public function test_callback_uses_pkce(): void
    {
        $provider = Mockery::mock(GoogleProvider::class);
        $provider->shouldReceive('enablePKCE')->once()->andReturnSelf();
        $provider->shouldReceive('user')->once()->andReturn(
            (new SocialiteUser)->setRaw(['email_verified' => true])->map(['id' => 'g-1', 'name' => 'A', 'email' => 'a@gmail.com'])
        );
        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);
        $this->googleCallback()->assertRedirectContains('/auth/google/done?code=');
    }

    public function test_unverified_google_email_redirects_unverified(): void
    {
        $this->mockGoogle(verified: false);
        $this->googleCallback()->assertRedirect($this->frontend().'/login?google_error=unverified&lang=en');
        $this->assertSame(0, User::count());
    }

    public function test_unverified_google_email_never_links_an_existing_account(): void
    {
        $user = User::factory()->create(['email' => 'aye@gmail.com']);
        $hash = $user->password;
        $user->createToken('a');
        $this->mockGoogle('g-123', 'aye@gmail.com', verified: false);
        $this->googleCallback()->assertRedirect($this->frontend().'/login?google_error=unverified&lang=en');
        $fresh = $user->fresh();
        $this->assertNull($fresh->google_id);
        $this->assertSame($hash, $fresh->password);
        $this->assertSame(1, $fresh->tokens()->count());
    }

    public function test_new_google_user_gets_a_code_bound_to_the_browser_nonce(): void
    {
        $this->mockGoogle('g-123', 'Aye@Gmail.com');
        $res = $this->googleCallback('Bur');
        $this->assertStringStartsWith($this->frontend().'/auth/google/done?code=', $res->headers->get('Location'));
        $this->assertStringEndsWith('&lang=my', $res->headers->get('Location'));
        $this->assertSame(0, User::count());
        $this->assertSame(
            [
                'google' => ['id' => 'g-123', 'name' => 'Aye Aye', 'email' => 'aye@gmail.com'],
                'language' => 'Bur',
                'nonce_hash' => $this->nonceHash(),
            ],
            $this->cached($this->codeFrom($res))
        );
        $this->assertNull(session('google_nonce'));
        $this->assertNull(session('google_lang'));
    }

    public function test_callback_writes_nothing_for_an_existing_email_user(): void
    {
        $user = User::factory()->create(['email' => 'aye@gmail.com']);
        $hash = $user->password;
        $user->createToken('a');
        $user->createToken('b');
        $this->mockGoogle('g-123', 'aye@gmail.com');
        $this->googleCallback()->assertRedirectContains('/auth/google/done?code=');
        $fresh = $user->fresh();
        $this->assertNull($fresh->google_id);
        $this->assertSame($hash, $fresh->password);
        $this->assertSame(2, $fresh->tokens()->count());
    }

    public function test_callback_and_exchange_sign_in_from_the_same_browser(): void
    {
        $user = User::factory()->create(['google_id' => 'g-123', 'email' => 'aye@gmail.com']);
        $this->mockGoogle('g-123', 'aye@gmail.com');
        $code = $this->codeFrom($this->googleCallback());
        $this->postJson('/api/auth/google/exchange', ['code' => $code, 'nonce' => self::NONCE])
            ->assertOk()->assertJson(['status' => 'logged_in', 'password_removed' => false]);
        $this->assertSame(1, $user->tokens()->count());
    }

    public function test_redirect_rate_limit_sends_the_user_back_to_login(): void
    {
        $this->realProviderConfig();
        $url = '/auth/google/redirect?lang=my&nonce='.$this->nonceHash();
        for ($i = 0; $i < 10; $i++) {
            $this->get($url)->assertRedirectContains('https://accounts.google.com/');
        }
        $this->get($url)->assertStatus(302)
            ->assertRedirect($this->frontend().'/login?google_error=failed&lang=my');
    }

    public function test_callback_rate_limit_sends_the_user_back_to_login(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->googleCallback('Bur', 'error=access_denied')
                ->assertRedirect($this->frontend().'/login?google_error=cancelled&lang=my');
        }
        $this->googleCallback('Bur', 'error=access_denied')->assertStatus(302)
            ->assertRedirect($this->frontend().'/login?google_error=failed&lang=my');
    }
}
