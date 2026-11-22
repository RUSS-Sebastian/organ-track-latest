<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\GoogleAuthService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Laravel\Socialite\Two\User as SocialiteUser;
use Tests\TestCase;

class GoogleSignupTest extends TestCase
{
    use RefreshDatabase;

    /** The secret the starting browser keeps in sessionStorage; the server only ever sees its hash before exchange. */
    private const NONCE = 'browser-secret-nonce';

    private function seedCode(string $id = 'g-123', string $email = 'aye@gmail.com', string $lang = 'Eng'): string
    {
        $googleUser = (new SocialiteUser)->setRaw(['email_verified' => true])
            ->map(['id' => $id, 'name' => 'Aye Aye', 'email' => $email]);

        return app(GoogleAuthService::class)->createLoginCode($googleUser, $lang, hash('sha256', self::NONCE));
    }

    private function exchange(string $code, ?string $nonce = self::NONCE)
    {
        return $this->postJson('/api/auth/google/exchange', array_filter(['code' => $code, 'nonce' => $nonce]));
    }

    private function signupToken(string $lang = 'Eng'): string
    {
        return $this->exchange($this->seedCode(lang: $lang))->json('signup_token');
    }

    private function complete(string $token, array $over = [])
    {
        return $this->postJson('/api/auth/google/complete', array_merge(
            ['signup_token' => $token, 'gender' => 'female', 'agree' => true], $over));
    }

    public function test_exchange_logs_in_an_existing_user(): void
    {
        User::factory()->create(['google_id' => 'g-123', 'email' => 'aye@gmail.com']);
        $res = $this->exchange($this->seedCode());
        $res->assertOk()->assertJson(['status' => 'logged_in', 'password_removed' => false]);
        $this->withHeader('Authorization', 'Bearer '.$res->json('token'))
            ->getJson('/api/me')->assertOk();
    }

    public function test_known_google_id_logs_in_even_if_email_changed(): void
    {
        $user = User::factory()->create(['google_id' => 'g-123', 'email' => 'old@gmail.com', 'password' => null]);
        $this->exchange($this->seedCode('g-123', 'new@gmail.com'))
            ->assertOk()->assertJson(['status' => 'logged_in', 'password_removed' => false]);
        $this->assertSame('old@gmail.com', $user->fresh()->email);
        $this->assertNull($user->fresh()->password);
    }

    public function test_existing_email_is_linked_only_at_exchange(): void
    {
        $user = User::factory()->create(['email' => 'aye@gmail.com']);
        $user->createToken('a');
        $user->createToken('b');
        $code = $this->seedCode();

        $this->assertNull($user->fresh()->google_id);
        $this->assertSame(2, $user->tokens()->count());

        $res = $this->exchange($code)->assertOk()->assertJson(['status' => 'logged_in', 'password_removed' => true]);
        $fresh = $user->fresh();
        $this->assertSame('g-123', $fresh->google_id);
        $this->assertNull($fresh->password);
        // The old tokens are gone; only the one just issued is left.
        $this->assertSame(1, $fresh->tokens()->count());
        $this->withHeader('Authorization', 'Bearer '.$res->json('token'))->getJson('/api/me')->assertOk();
    }

    public function test_link_matches_email_case_insensitively(): void
    {
        $user = User::factory()->create(['email' => 'aye@gmail.com']);
        $this->exchange($this->seedCode('g-123', 'Aye@Gmail.com'))->assertOk();
        $this->assertSame(1, User::count());
        $this->assertSame('g-123', $user->fresh()->google_id);
    }

    public function test_email_of_an_account_linked_to_another_google_id_returns_409(): void
    {
        $user = User::factory()->create(['email' => 'aye@gmail.com', 'google_id' => 'g-old']);
        $oldHash = $user->password;
        $user->createToken('a');
        $code = $this->seedCode('g-123', 'aye@gmail.com');

        $this->exchange($code)->assertStatus(409)
            ->assertExactJson(['message' => 'This email is already connected to a different Google account.']);
        $fresh = $user->fresh();
        $this->assertSame('g-old', $fresh->google_id);
        $this->assertSame($oldHash, $fresh->password);
        $this->assertSame(1, $fresh->tokens()->count());
        $this->assertSame(1, User::count());
        $this->exchange($code)->assertStatus(410);
    }

    public function test_exchange_with_the_wrong_nonce_returns_410_and_links_nothing(): void
    {
        $user = User::factory()->create(['email' => 'aye@gmail.com']);
        $hash = $user->password;
        $user->createToken('a');
        $code = $this->seedCode();

        $this->exchange($code, 'another-browser')->assertStatus(410);
        $fresh = $user->fresh();
        $this->assertNull($fresh->google_id);
        $this->assertSame($hash, $fresh->password);
        $this->assertSame(1, $fresh->tokens()->count());

        // The code was used up by the failed attempt.
        $this->exchange($code)->assertStatus(410);
        $this->assertNull($user->fresh()->google_id);
    }

    public function test_exchange_requires_a_nonce(): void
    {
        $code = $this->seedCode();
        $this->exchange($code, null)->assertStatus(422)->assertJsonValidationErrors('nonce');
        // A rejected request does not use the code up.
        $this->exchange($code)->assertOk();
    }

    public function test_exchange_returns_needs_signup_for_new_user(): void
    {
        $this->exchange($this->seedCode())
            ->assertOk()
            ->assertJson(['status' => 'needs_signup', 'name' => 'Aye Aye', 'email' => 'aye@gmail.com'])
            ->assertJsonStructure(['signup_token']);
        $this->assertSame(0, User::count());
    }

    public function test_code_is_single_use(): void
    {
        $code = $this->seedCode();
        $this->exchange($code)->assertOk();
        $this->exchange($code)->assertStatus(410)->assertJson(['message' => 'Sign-in expired. Please try again.']);
    }

    public function test_code_is_still_valid_after_119_seconds(): void
    {
        $code = $this->seedCode();
        $this->travel(119)->seconds();
        $this->exchange($code)->assertOk();
    }

    public function test_code_expires_after_120_seconds(): void
    {
        $code = $this->seedCode();
        $this->travel(121)->seconds();
        $this->exchange($code)->assertStatus(410);
    }

    public function test_unknown_code_returns_410(): void
    {
        $this->exchange('nope')->assertStatus(410);
    }

    public function test_exchange_requires_a_code(): void
    {
        $this->postJson('/api/auth/google/exchange', ['nonce' => self::NONCE])
            ->assertStatus(422)->assertJsonValidationErrors('code');
    }

    public function test_google_login_keeps_only_the_five_newest_tokens(): void
    {
        $user = User::factory()->create(['google_id' => 'g-123', 'email' => 'aye@gmail.com']);
        $tokens = collect(range(1, 6))->map(fn () => $this->exchange($this->seedCode())->assertOk()->json('token'));

        $this->assertSame(5, $user->tokens()->count());
        $this->assertFalse($user->tokens()->whereKey((int) explode('|', $tokens[0])[0])->exists());
    }

    public function test_complete_creates_user_with_gender_language_and_token(): void
    {
        $res = $this->complete($this->signupToken('Bur'));
        $res->assertStatus(201)->assertJson(['status' => 'logged_in', 'password_removed' => false]);
        $user = User::where('email', 'aye@gmail.com')->first();
        $this->assertSame('Bur', $user->language_preference);
        $this->assertSame('female', $user->gender);
        $this->assertNull($user->password);
        $this->assertSame('g-123', $user->google_id);
        $this->withHeader('Authorization', 'Bearer '.$res->json('token'))
            ->getJson('/api/me')->assertOk();
    }

    public function test_language_sent_to_complete_overrides_the_cached_one(): void
    {
        $this->complete($this->signupToken('Bur'), ['language' => 'Eng'])->assertStatus(201);
        $this->assertSame('Eng', User::where('email', 'aye@gmail.com')->value('language_preference'));
    }

    public function test_complete_rejects_an_unknown_language(): void
    {
        $this->complete($this->signupToken(), ['language' => 'Fr'])
            ->assertStatus(422)->assertJsonValidationErrors('language');
    }

    public function test_complete_requires_gender_and_agreement(): void
    {
        $token = $this->signupToken();
        $this->complete($token, ['gender' => null])->assertStatus(422)->assertJsonValidationErrors('gender');
        $this->complete($token, ['agree' => false])->assertStatus(422)->assertJsonValidationErrors('agree');
        $this->complete($token)->assertStatus(201);
    }

    public function test_complete_cannot_be_used_twice(): void
    {
        $token = $this->signupToken();
        $this->complete($token)->assertStatus(201);
        $this->complete($token)->assertStatus(410);
        $this->assertSame(1, User::count());
    }

    public function test_signup_token_expires_after_15_minutes(): void
    {
        $token = $this->signupToken();
        $this->travel(16)->minutes();
        $this->complete($token)->assertStatus(410);
    }

    public function test_complete_links_a_user_that_appeared_meanwhile(): void
    {
        $token = $this->signupToken();
        $existing = User::factory()->create(['email' => 'Aye@Gmail.com']);
        $this->complete($token)->assertStatus(201)->assertJson(['password_removed' => true]);
        $this->assertSame(1, User::count());
        $this->assertSame('g-123', $existing->fresh()->google_id);
    }

    public function test_complete_returns_410_on_google_conflict(): void
    {
        $token = $this->signupToken();
        User::factory()->create(['email' => 'aye@gmail.com', 'google_id' => 'other']);
        $this->complete($token)->assertStatus(410);
        $this->assertSame(1, User::count());
    }

    public function test_code_held_by_another_request_returns_410(): void
    {
        $code = $this->seedCode();
        $lock = Cache::lock('google_code_lock:'.hash('sha256', $code), 10);
        $this->assertTrue($lock->get());
        $this->exchange($code)->assertStatus(410);
        $lock->release();
        $this->exchange($code)->assertOk();
    }

    public function test_signup_token_held_by_another_request_returns_410(): void
    {
        $token = $this->signupToken();
        $lock = Cache::lock('google_signup_lock:'.hash('sha256', $token), 10);
        $this->assertTrue($lock->get());
        $this->complete($token)->assertStatus(410);
        $this->assertSame(0, User::count());
    }

    public function test_complete_returns_410_when_creation_hits_a_unique_violation(): void
    {
        $token = $this->signupToken();
        // Another request creates the same user after our re-check but before our save.
        User::creating(function () {
            DB::table('users')->insert([
                'name' => 'Racer', 'gender' => 'male', 'email' => 'aye@gmail.com', 'google_id' => 'g-123',
                'created_at' => now(), 'updated_at' => now(),
            ]);
        });
        $this->complete($token)->assertStatus(410);
        $this->assertSame(1, User::count());
    }

    public function test_auth_endpoints_have_independent_rate_limits(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/login', ['email' => 'a@b.com', 'password' => 'x'])->assertStatus(401);
        }
        $this->postJson('/api/login', ['email' => 'a@b.com', 'password' => 'x'])->assertStatus(429);
        $this->exchange('nope')->assertStatus(410);
    }

    public function test_exchange_is_rate_limited(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->exchange('x')->assertStatus(410);
        }
        $this->exchange('x')->assertStatus(429);
    }

    public function test_complete_is_rate_limited(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/auth/google/complete', [])->assertStatus(422);
        }
        $this->postJson('/api/auth/google/complete', [])->assertStatus(429);
    }
}
