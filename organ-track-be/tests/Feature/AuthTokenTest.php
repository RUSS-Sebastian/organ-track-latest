<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTokenTest extends TestCase
{
    use RefreshDatabase;

    private function login(User $user): ?string
    {
        return $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->json('token');
    }

    public function test_a_sixth_login_deletes_the_oldest_token(): void
    {
        $user = User::factory()->create();
        $tokens = collect(range(1, 6))->map(fn () => $this->login($user));

        $this->assertSame(5, $user->tokens()->count());
        $this->assertFalse($user->tokens()->whereKey((int) explode('|', $tokens[0])[0])->exists());
    }

    public function test_login_deletes_the_users_expired_tokens(): void
    {
        $user = User::factory()->create();
        $user->createToken('api-token', [], now()->subDay());

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'password'])->assertOk();

        $this->assertSame(0, $user->tokens()->where('expires_at', '<', now())->count());
    }

    public function test_other_users_tokens_are_untouched(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        $b->createToken('api-token', [], now()->addDays(7));
        $b->createToken('api-token', [], now()->addDays(7));

        foreach (range(1, 6) as $i) {
            $this->login($a);
        }

        $this->assertSame(5, $a->tokens()->count());
        $this->assertSame(2, $b->tokens()->count());
    }

    public function test_password_login_fails_for_an_account_without_password(): void
    {
        $user = User::factory()->create(['password' => null, 'google_id' => 'g-1']);

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'anything'])
            ->assertStatus(401)->assertJson(['message' => 'Invalid credentials']);
    }

    public function test_google_only_user_cannot_set_a_password_in_profile(): void
    {
        $user = User::factory()->create(['password' => null, 'google_id' => 'g-1']);

        $this->actingAs($user)->putJson('/api/profile/password', [
            'password' => 'NewPass1!',
            'password_confirmation' => 'NewPass1!',
        ])
            ->assertStatus(422)
            ->assertJsonPath('errors.password.0', 'This account signs in with Google.');
        $this->assertNull($user->fresh()->password);
    }

    public function test_me_reports_google_and_password_flags(): void
    {
        $google = User::factory()->create(['password' => null, 'google_id' => 'g-1']);
        $this->actingAs($google)->getJson('/api/me')
            ->assertJson(['google_connected' => true, 'has_password' => false])->assertJsonMissingPath('google_id');

        $plain = User::factory()->create();
        $this->actingAs($plain)->getJson('/api/me')
            ->assertJson(['google_connected' => false, 'has_password' => true]);
    }

    public function test_expired_tokens_are_pruned_daily(): void
    {
        $this->artisan('schedule:list')->expectsOutputToContain('sanctum:prune-expired --hours=24')->assertSuccessful();
    }
}
