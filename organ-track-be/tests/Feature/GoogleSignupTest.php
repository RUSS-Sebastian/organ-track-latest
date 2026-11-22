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

    private function seedCode(string $id = 'g-123', string $email = 'aye@gmail.com', string $lang = 'Eng'): string
    {
        $googleUser = (new SocialiteUser)->setRaw(['email_verified' => true])
            ->map(['id' => $id, 'name' => 'Aye Aye', 'email' => $email]);

        return app(GoogleAuthService::class)->createLoginCode($googleUser, $lang);
    }

    private function signupToken(string $lang = 'Eng'): string
    {
        return $this->postJson('/api/auth/google/exchange', ['code' => $this->seedCode(lang: $lang)])
            ->json('signup_token');
    }

    private function complete(string $token, array $over = [])
    {
        return $this->postJson('/api/auth/google/complete', array_merge(
            ['signup_token' => $token, 'gender' => 'female', 'agree' => true], $over));
    }

    public function test_exchange_logs_in_an_existing_user(): void
    {
        User::factory()->create(['google_id' => 'g-123', 'email' => 'aye@gmail.com']);
        $res = $this->postJson('/api/auth/google/exchange', ['code' => $this->seedCode()]);
        $res->assertOk()->assertJson(['status' => 'logged_in', 'password_removed' => false]);
        $this->withHeader('Authorization', 'Bearer '.$res->json('token'))
            ->getJson('/api/me')->assertOk();
    }

    public function test_exchange_reports_password_removed_after_linking(): void
    {
        User::factory()->create(['email' => 'aye@gmail.com']);
        $this->postJson('/api/auth/google/exchange', ['code' => $this->seedCode()])
            ->assertOk()->assertJson(['status' => 'logged_in', 'password_removed' => true]);
    }

    public function test_exchange_returns_needs_signup_for_new_user(): void
    {
        $this->postJson('/api/auth/google/exchange', ['code' => $this->seedCode()])
            ->assertOk()
            ->assertJson(['status' => 'needs_signup', 'name' => 'Aye Aye', 'email' => 'aye@gmail.com'])
            ->assertJsonStructure(['signup_token']);
        $this->assertSame(0, User::count());
    }

    public function test_code_is_single_use(): void
    {
        $code = $this->seedCode();
        $this->postJson('/api/auth/google/exchange', ['code' => $code])->assertOk();
        $this->postJson('/api/auth/google/exchange', ['code' => $code])
            ->assertStatus(410)->assertJson(['message' => 'Sign-in expired. Please try again.']);
    }

    public function test_code_expires_after_60_seconds(): void
    {
        $code = $this->seedCode();
        $this->travel(61)->seconds();
        $this->postJson('/api/auth/google/exchange', ['code' => $code])->assertStatus(410);
    }

    public function test_unknown_code_returns_410(): void
    {
        $this->postJson('/api/auth/google/exchange', ['code' => 'nope'])->assertStatus(410);
    }

    public function test_exchange_requires_a_code(): void
    {
        $this->postJson('/api/auth/google/exchange', [])->assertStatus(422);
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
        $this->postJson('/api/auth/google/exchange', ['code' => $code])->assertStatus(410);
        $lock->release();
        $this->postJson('/api/auth/google/exchange', ['code' => $code])->assertOk();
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
        $this->postJson('/api/auth/google/exchange', ['code' => 'nope'])->assertStatus(410);
    }

    public function test_exchange_is_rate_limited(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/auth/google/exchange', ['code' => 'x'])->assertStatus(410);
        }
        $this->postJson('/api/auth/google/exchange', ['code' => 'x'])->assertStatus(429);
    }

    public function test_complete_is_rate_limited(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/auth/google/complete', [])->assertStatus(422);
        }
        $this->postJson('/api/auth/google/complete', [])->assertStatus(429);
    }
}
