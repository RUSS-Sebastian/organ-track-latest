<?php

namespace Tests\Feature;

use App\Http\Controllers\Auth\PasswordResetController;
use App\Models\User;
use App\Notifications\GoogleAccountPasswordNotification;
use App\Notifications\ResetPasswordNotification;
use App\Services\FrontendUrl;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_password_reset_tokens_table_exists_with_expected_columns(): void
    {
        $this->assertTrue(Schema::hasTable('password_reset_tokens'));
        $this->assertTrue(Schema::hasColumns('password_reset_tokens', ['email', 'token', 'created_at']));
    }

    public function test_forgot_password_sends_a_reset_link_with_a_uniform_response(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'hla@example.com']);

        $this->postJson('/api/forgot-password', ['email' => '  HLA@Example.com '])
            ->assertOk()
            ->assertExactJson(['message' => PasswordResetController::GENERIC_MESSAGE]);

        Notification::assertSentTo($user, ResetPasswordNotification::class, function ($n) use ($user) {
            $url = $n->toMail($user)->actionUrl;
            $this->assertStringStartsWith(FrontendUrl::to('/reset-password?token='), $url);
            $this->assertStringContainsString('email='.urlencode('hla@example.com'), $url);
            $this->assertStringNotContainsString('lang=my', $url);

            return true;
        });
        $this->assertDatabaseHas('password_reset_tokens', ['email' => 'hla@example.com']);
    }

    public function test_forgot_password_link_encodes_plus_sign_and_keeps_burmese(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'name+test@example.com', 'language_preference' => 'Bur']);

        $this->postJson('/api/forgot-password', ['email' => 'name+test@example.com'])->assertOk();

        Notification::assertSentTo($user, ResetPasswordNotification::class, function ($n) use ($user) {
            $url = $n->toMail($user)->actionUrl;
            $this->assertStringContainsString('email=name%2Btest%40example.com', $url);
            $this->assertStringContainsString('&lang=my', $url);

            return true;
        });
    }

    public function test_forgot_password_for_unknown_email_sends_nothing_and_answers_the_same(): void
    {
        Notification::fake();

        $this->postJson('/api/forgot-password', ['email' => 'nobody@example.com'])
            ->assertOk()
            ->assertExactJson(['message' => PasswordResetController::GENERIC_MESSAGE]);

        Notification::assertNothingSent();
    }

    public function test_forgot_password_for_google_only_account_sends_google_notice_and_no_token(): void
    {
        Notification::fake();
        $user = User::factory()->create(['password' => null, 'google_id' => 'g-1']);

        $this->postJson('/api/forgot-password', ['email' => $user->email])
            ->assertOk()
            ->assertExactJson(['message' => PasswordResetController::GENERIC_MESSAGE]);

        Notification::assertSentTo($user, GoogleAccountPasswordNotification::class);
        Notification::assertNotSentTo($user, ResetPasswordNotification::class);
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => $user->email]);
    }

    public function test_second_request_within_a_minute_still_answers_the_same(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        foreach ([1, 2] as $_) {
            $this->postJson('/api/forgot-password', ['email' => $user->email])
                ->assertOk()
                ->assertExactJson(['message' => PasswordResetController::GENERIC_MESSAGE]);
        }

        Notification::assertSentToTimes($user, ResetPasswordNotification::class, 1);
    }

    public function test_forgot_password_keeps_the_uniform_response_when_the_email_fails(): void
    {
        $user = User::factory()->create();
        Notification::shouldReceive('send')->once()->andThrow(new \RuntimeException('SMTP down'));

        $this->postJson('/api/forgot-password', ['email' => $user->email])
            ->assertOk()
            ->assertExactJson(['message' => PasswordResetController::GENERIC_MESSAGE]);
    }

    public function test_forgot_password_is_rate_limited_after_3_attempts_per_minute_per_email(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        for ($i = 0; $i < 3; $i++) {
            $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();
        }

        $this->postJson('/api/forgot-password', ['email' => $user->email])->assertStatus(429);
    }

    public function test_forgot_password_rejects_non_string_email_with_422(): void
    {
        $this->postJson('/api/forgot-password', ['email' => ['x@example.com']])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    private function tokenFor(User $user): string
    {
        return Password::createToken($user);
    }

    private function resetPayload(string $email, string $token, string $password = 'NewPass1!x', ?string $confirmation = null): array
    {
        return [
            'email' => $email,
            'token' => $token,
            'password' => $password,
            'password_confirmation' => $confirmation ?? $password,
        ];
    }

    public function test_valid_token_resets_password_logs_out_everywhere_and_verifies_email(): void
    {
        $user = User::factory()->unverified()->create(['email' => 'hla@example.com', 'password' => Hash::make('OldPass1!x')]);
        $user->createToken('phone');
        $user->createToken('laptop');

        $this->postJson('/api/reset-password', [
            'email' => ' HLA@example.com ', 'token' => $this->tokenFor($user),
            'password' => 'NewPass1!x', 'password_confirmation' => 'NewPass1!x',
        ])->assertOk()->assertJson(['message' => 'Password reset successfully. Please log in with your new password.']);

        $user->refresh();
        $this->assertTrue(Hash::check('NewPass1!x', $user->password));
        $this->assertSame(0, $user->tokens()->count());
        $this->assertTrue($user->hasVerifiedEmail());
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => 'hla@example.com']);
        $this->postJson('/api/login', ['email' => 'hla@example.com', 'password' => 'OldPass1!x'])->assertStatus(401);
        $this->postJson('/api/login', ['email' => 'hla@example.com', 'password' => 'NewPass1!x'])->assertOk();
    }

    public function test_invalid_expired_or_reused_token_is_rejected_without_changing_password(): void
    {
        $user = User::factory()->create(['email' => 'hla@example.com', 'password' => Hash::make('OldPass1!x')]);

        $this->postJson('/api/reset-password', $this->resetPayload($user->email, 'wrong-token'))
            ->assertStatus(422)->assertJson(['code' => 'invalid_token']);
        $this->assertTrue(Hash::check('OldPass1!x', $user->fresh()->password));

        $expired = $this->tokenFor($user);
        $this->travel(61)->minutes();
        $this->postJson('/api/reset-password', $this->resetPayload($user->email, $expired))
            ->assertStatus(422)->assertJson(['code' => 'invalid_token']);
        $this->assertTrue(Hash::check('OldPass1!x', $user->fresh()->password));
        $this->travelBack();

        $token = $this->tokenFor($user);
        $this->postJson('/api/reset-password', $this->resetPayload($user->email, $token))->assertOk();
        $this->postJson('/api/reset-password', $this->resetPayload($user->email, $token, 'Another1!x'))
            ->assertStatus(422)->assertJson(['code' => 'invalid_token']);
        $this->assertTrue(Hash::check('NewPass1!x', $user->fresh()->password));
    }

    public function test_only_the_newest_link_works_after_two_requests(): void
    {
        $user = User::factory()->create();
        $first = $this->tokenFor($user);
        $second = $this->tokenFor($user);

        $this->postJson('/api/reset-password', $this->resetPayload($user->email, $first))
            ->assertStatus(422)->assertJson(['code' => 'invalid_token']);
        $this->postJson('/api/reset-password', $this->resetPayload($user->email, $second))->assertOk();
    }

    public function test_token_for_another_email_is_rejected(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create(['password' => Hash::make('OldPass1!x')]);

        $this->postJson('/api/reset-password', $this->resetPayload($b->email, $this->tokenFor($a)))
            ->assertStatus(422)->assertJson(['code' => 'invalid_token']);
        $this->assertTrue(Hash::check('OldPass1!x', $b->fresh()->password));
    }

    public function test_reset_rejects_weak_or_unconfirmed_passwords(): void
    {
        $user = User::factory()->create();
        $token = $this->tokenFor($user);

        $this->postJson('/api/reset-password', $this->resetPayload($user->email, $token, 'weakpass'))
            ->assertStatus(422)->assertJsonValidationErrors('password');
        $this->postJson('/api/reset-password', $this->resetPayload($user->email, $token, 'NewPass1!x', 'NewPass1!y'))
            ->assertStatus(422)->assertJsonValidationErrors('password');
    }

    public function test_reset_is_rate_limited_after_10_attempts_per_minute(): void
    {
        $user = User::factory()->create();

        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/reset-password', $this->resetPayload($user->email, 'wrong-token'))->assertStatus(422);
        }

        $this->postJson('/api/reset-password', $this->resetPayload($user->email, 'wrong-token'))->assertStatus(429);
    }

    public function test_google_notice_action_link_follows_the_language_preference(): void
    {
        $bur = User::factory()->create(['language_preference' => 'Bur']);
        $eng = User::factory()->create(['language_preference' => 'Eng']);

        $burUrl = (new GoogleAccountPasswordNotification)->toMail($bur)->actionUrl;
        $engUrl = (new GoogleAccountPasswordNotification)->toMail($eng)->actionUrl;

        $this->assertStringEndsWith('/login?lang=my', $burUrl);
        $this->assertStringEndsWith('/login', $engUrl);
        $this->assertStringNotContainsString('lang', $engUrl);
    }

    public function test_reset_email_expiry_line_follows_the_configured_minutes(): void
    {
        config(['auth.passwords.users.expire' => 45]);
        $user = User::factory()->create();

        $lines = implode(' ', (new ResetPasswordNotification('tok'))->toMail($user)->outroLines);

        $this->assertStringContainsString('45 minutes', $lines);
        $this->assertStringContainsString('၄၅', $lines);
    }

    public function test_google_only_account_cannot_get_a_password_through_reset(): void
    {
        $user = User::factory()->create(['password' => null, 'google_id' => 'g-1']);

        $token = $this->tokenFor($user);

        $this->postJson('/api/reset-password', $this->resetPayload($user->email, $token))
            ->assertStatus(422)->assertJson(['code' => 'invalid_token']);
        $this->assertNull($user->fresh()->password);
    }
}
