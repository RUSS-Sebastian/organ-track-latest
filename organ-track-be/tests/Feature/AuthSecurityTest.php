<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_requires_at_least_8_characters(): void
    {
        $this->postJson('/api/register', $this->registration('Abc12!x'))
            ->assertStatus(422)
            ->assertJsonValidationErrors('password');

        $this->postJson('/api/register', $this->registration('Abc12!xy'))
            ->assertCreated();
    }

    public function test_login_is_rate_limited_after_10_attempts_per_minute(): void
    {
        $user = User::factory()->create();

        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/login', ['email' => $user->email, 'password' => 'wrong'])
                ->assertStatus(401);
        }

        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'wrong'])
            ->assertStatus(429);
    }

    public function test_registration_is_rate_limited_after_5_attempts_per_minute(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/register', [])->assertStatus(422);
        }

        $this->postJson('/api/register', [])->assertStatus(429);
    }

    public function test_changing_the_password_revokes_the_users_other_tokens(): void
    {
        $user = User::factory()->create();
        $current = $user->createToken('api-token')->plainTextToken;
        $user->createToken('api-token');
        $user->createToken('api-token');
        $otherUserToken = User::factory()->create()->createToken('api-token');

        $this->withToken($current)
            ->putJson('/api/profile', ['password' => 'NewPass1!', 'password_confirmation' => 'NewPass1!'])
            ->assertOk();

        $this->assertSame(1, $user->tokens()->count(), 'only the token that made the request is kept');
        $this->assertSame((int) explode('|', $current)[0], $user->tokens()->value('id'));
        $this->assertNotNull($otherUserToken->accessToken->fresh(), 'other users are not affected');
    }

    public function test_updating_the_profile_without_a_password_keeps_all_tokens(): void
    {
        $user = User::factory()->create();
        $current = $user->createToken('api-token')->plainTextToken;
        $user->createToken('api-token');

        $this->withToken($current)->putJson('/api/profile', ['name' => 'New Name'])->assertOk();

        $this->assertSame(2, $user->tokens()->count());
    }

    private function registration(string $password): array
    {
        return [
            'name' => 'Test',
            'email' => 'new@example.com',
            'password' => $password,
            'password_confirmation' => $password,
            'gender' => 'female',
        ];
    }
}
