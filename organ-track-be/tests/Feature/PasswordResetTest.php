<?php

namespace Tests\Feature;

use App\Http\Controllers\Auth\PasswordResetController;
use App\Models\User;
use App\Notifications\GoogleAccountPasswordNotification;
use App\Notifications\ResetPasswordNotification;
use App\Services\FrontendUrl;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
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
}
