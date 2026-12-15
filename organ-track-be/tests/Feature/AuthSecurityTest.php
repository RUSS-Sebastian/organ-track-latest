<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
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

    public function test_registration_rejects_weak_passwords(): void
    {
        foreach (['password123', 'Password12', 'password!', 'PASSWORD1!'] as $weak) {
            $this->postJson('/api/register', $this->registration($weak))
                ->assertStatus(422)
                ->assertJsonValidationErrors('password');
        }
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
        $user = User::factory()->create(); // default password is 'password'
        $current = $user->createToken('api-token')->plainTextToken;
        $user->createToken('api-token');
        $user->createToken('api-token');
        $otherUserToken = User::factory()->create()->createToken('api-token');

        $this->withToken($current)
            ->putJson('/api/profile/password', [
                'current_password' => 'password',
                'password' => 'NewPass1!',
                'password_confirmation' => 'NewPass1!',
            ])
            ->assertOk()
            ->assertJson(['message' => 'Password updated successfully.']);

        $this->assertTrue(Hash::check('NewPass1!', $user->fresh()->password));
        $this->assertSame(1, $user->tokens()->count(), 'only the token that made the request is kept');
        $this->assertSame((int) explode('|', $current)[0], $user->tokens()->value('id'));
        $this->assertNotNull($otherUserToken->accessToken->fresh(), 'other users are not affected');
    }

    public function test_changing_password_requires_correct_current_password(): void
    {
        $user = User::factory()->create();
        $current = $user->createToken('api-token')->plainTextToken;
        $user->createToken('api-token');

        $this->withToken($current)
            ->putJson('/api/profile/password', [
                'current_password' => 'wrong-password',
                'password' => 'NewPass1!',
                'password_confirmation' => 'NewPass1!',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('current_password');

        $this->withToken($current)
            ->putJson('/api/profile/password', [
                'password' => 'NewPass1!',
                'password_confirmation' => 'NewPass1!',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('current_password');

        $this->assertTrue(Hash::check('password', $user->fresh()->password));
        $this->assertSame(2, $user->tokens()->count());
    }

    public function test_changing_password_rejects_weak_reused_or_mismatched_passwords(): void
    {
        $user = User::factory()->create(['password' => Hash::make('StrongOld1!')]);
        $token = $user->createToken('api-token')->plainTextToken;

        // Reusing current password
        $this->withToken($token)
            ->putJson('/api/profile/password', [
                'current_password' => 'StrongOld1!',
                'password' => 'StrongOld1!',
                'password_confirmation' => 'StrongOld1!',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('password');

        // Missing complexity (no uppercase, number, or symbol)
        $this->withToken($token)
            ->putJson('/api/profile/password', [
                'current_password' => 'StrongOld1!',
                'password' => 'lowercaseonly',
                'password_confirmation' => 'lowercaseonly',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('password');

        // Mismatched confirmation
        $this->withToken($token)
            ->putJson('/api/profile/password', [
                'current_password' => 'StrongOld1!',
                'password' => 'NewPass1!',
                'password_confirmation' => 'OtherPass1!',
            ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('password');

        $this->assertTrue(Hash::check('StrongOld1!', $user->fresh()->password));
    }

    public function test_changing_password_is_rate_limited_after_5_attempts_per_minute(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api-token')->plainTextToken;

        for ($i = 0; $i < 5; $i++) {
            $this->withToken($token)
                ->putJson('/api/profile/password', [
                    'current_password' => 'wrong-password',
                    'password' => 'NewPass1!',
                    'password_confirmation' => 'NewPass1!',
                ])
                ->assertStatus(422);
        }

        $this->withToken($token)
            ->putJson('/api/profile/password', [
                'current_password' => 'password',
                'password' => 'NewPass1!',
                'password_confirmation' => 'NewPass1!',
            ])
            ->assertStatus(429);

        $this->assertTrue(Hash::check('password', $user->fresh()->password));
    }

    public function test_put_profile_rejects_password_updates(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api-token')->plainTextToken;
        $user->createToken('api-token');

        $this->withToken($token)
            ->putJson('/api/profile', [
                'name' => 'New Name',
                'password' => 'NewPass1!',
                'password_confirmation' => 'NewPass1!',
            ])
            ->assertStatus(422)
            ->assertJsonPath('messages.password.0', 'Use PUT /api/profile/password to change your password.');

        $this->assertTrue(Hash::check('password', $user->fresh()->password));
        $this->assertSame(2, $user->tokens()->count());
    }

    public function test_changing_password_requires_authentication(): void
    {
        $this->putJson('/api/profile/password', [
            'current_password' => 'password',
            'password' => 'NewPass1!',
            'password_confirmation' => 'NewPass1!',
        ])->assertStatus(401);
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
