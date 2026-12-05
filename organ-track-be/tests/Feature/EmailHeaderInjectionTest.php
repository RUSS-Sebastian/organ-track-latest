<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\VerifyEmailNotification;
use App\Support\EmailRules;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Validator;
use Tests\TestCase;

/**
 * Email addresses must never carry CR/LF (or NUL) into a mail header.
 * See docs/AUTHENTICATION_AND_AUTHORIZATION.md and DEEPSEEK.md.
 */
class EmailHeaderInjectionTest extends TestCase
{
    use RefreshDatabase;

    private const PAYLOAD = "\"a\r\nBcc: attacker@evil.test\"@example.com";

    public function test_registration_rejects_an_email_with_crlf(): void
    {
        Notification::fake();

        $this->postJson('/api/register', $this->registration(self::PAYLOAD))
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');

        $this->assertDatabaseCount('users', 0);
        Notification::assertNothingSent();
    }

    public function test_registration_rejects_bare_crlf_and_newline_in_the_email(): void
    {
        Notification::fake();

        foreach ([
            "victim@example.com\r\nBcc: attacker@evil.test",
            "victim@example.com\nBcc: attacker@evil.test",
            "\"a\nb\"@example.com",
        ] as $payload) {
            $this->postJson('/api/register', $this->registration($payload))
                ->assertStatus(422)
                ->assertJsonValidationErrors('email');
        }

        $this->assertDatabaseCount('users', 0);
        Notification::assertNothingSent();
    }

    public function test_registration_still_accepts_a_normal_email(): void
    {
        Notification::fake();

        $this->postJson('/api/register', $this->registration('valid@example.com'))
            ->assertCreated();

        $this->assertDatabaseHas('users', ['email' => 'valid@example.com']);
        Notification::assertSentTo(User::firstOrFail(), VerifyEmailNotification::class);
    }

    public function test_login_rejects_an_email_with_crlf(): void
    {
        $this->postJson('/api/login', [
            'email' => self::PAYLOAD,
            'password' => 'password',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_forgot_password_rejects_an_email_with_crlf(): void
    {
        $this->postJson('/api/forgot-password', ['email' => self::PAYLOAD])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_resend_verification_rejects_an_email_with_crlf(): void
    {
        $this->postJson('/api/email/verification-notification', ['email' => self::PAYLOAD])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_the_email_rules_reject_a_nul_byte(): void
    {
        $validator = Validator::make(
            ['email' => "victim@example.com\0"],
            ['email' => EmailRules::basic()],
        );

        $this->assertTrue($validator->fails());
        $this->assertArrayHasKey('email', $validator->errors()->toArray());
    }

    private function registration(string $email): array
    {
        return [
            'name' => 'Test',
            'email' => $email,
            'password' => 'StrongPass1!',
            'password_confirmation' => 'StrongPass1!',
            'gender' => 'female',
        ];
    }
}
