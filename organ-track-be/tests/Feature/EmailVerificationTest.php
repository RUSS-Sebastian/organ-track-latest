<?php

namespace Tests\Feature;

use App\Models\HealthProfile;
use App\Models\User;
use App\Notifications\VerifyEmailNotification;
use App\Services\EmailVerificationService;
use App\Services\FrontendUrl;
use App\Services\GoogleAuthService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\URL;
use Laravel\Socialite\Two\User as SocialiteUser;
use Tests\TestCase;

class EmailVerificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_creates_unverified_user_and_sends_verification_notification(): void
    {
        Notification::fake();

        $res = $this->postJson('/api/register', [
            'name' => 'Hla Hla',
            'email' => '  Hla@Example.COM ',
            'password' => 'StrongPass1!',
            'password_confirmation' => 'StrongPass1!',
            'gender' => 'female',
            'language_preference' => 'Bur',
        ]);

        $res->assertCreated()
            ->assertJson([
                'requires_verification' => true,
                'verification_email_sent' => true,
            ]);

        $user = User::where('email', 'hla@example.com')->firstOrFail();
        $this->assertFalse($user->hasVerifiedEmail());
        $this->assertNull($user->email_verified_at);
        $this->assertSame('Bur', $user->language_preference);

        Notification::assertSentTo($user, VerifyEmailNotification::class, function (VerifyEmailNotification $notification) use ($user) {
            $mail = $notification->toMail($user);

            $this->assertStringContainsString('/auth/email/verify/'.$user->id.'/'.sha1($user->email), $mail->actionUrl);
            $this->assertStringContainsString('signature=', $mail->actionUrl);

            return true;
        });
    }

    public function test_registration_still_succeeds_when_the_verification_email_fails(): void
    {
        $this->mock(EmailVerificationService::class)
            ->shouldReceive('send')
            ->once()
            ->andThrow(new \RuntimeException('SMTP down'));

        $res = $this->postJson('/api/register', [
            'name' => 'Hla Hla',
            'email' => 'hla@example.com',
            'password' => 'StrongPass1!',
            'password_confirmation' => 'StrongPass1!',
            'gender' => 'female',
        ]);

        $res->assertCreated()
            ->assertJson([
                'requires_verification' => true,
                'verification_email_sent' => false,
            ]);

        $this->assertFalse(User::where('email', 'hla@example.com')->firstOrFail()->hasVerifiedEmail());
    }

    public function test_unverified_user_cannot_login_with_correct_password_and_gets_403(): void
    {
        $user = User::factory()->unverified()->create();

        $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'password',
        ])
            ->assertStatus(403)
            ->assertJson([
                'code' => 'email_not_verified',
            ])
            ->assertJsonMissingPath('token');

        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_unverified_user_with_wrong_password_gets_401_to_prevent_enumeration(): void
    {
        $user = User::factory()->unverified()->create();

        $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])
            ->assertStatus(401)
            ->assertExactJson(['message' => 'Invalid credentials']);
    }

    public function test_valid_signed_link_verifies_user_is_idempotent_and_allows_login(): void
    {
        $user = User::factory()->unverified()->create();

        $url = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->email)]
        );

        $this->get($url)->assertRedirect(FrontendUrl::to('/login?verified=1'));
        $this->assertTrue($user->fresh()->hasVerifiedEmail());

        // Clicking the same link a second time remains idempotent.
        $this->get($url)->assertRedirect(FrontendUrl::to('/login?verified=1'));

        $login = $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'password',
        ])->assertOk();

        $this->withToken($login->json('token'))
            ->getJson('/api/me')
            ->assertOk()
            ->assertJson(['email' => $user->email]);
    }

    public function test_expired_or_tampered_link_redirects_without_verifying(): void
    {
        $user = User::factory()->unverified()->create();

        $expired = URL::temporarySignedRoute(
            'verification.verify',
            now()->subMinute(),
            ['id' => $user->id, 'hash' => sha1($user->email)]
        );
        $this->get($expired)->assertRedirect(FrontendUrl::to('/verify-email?status=expired'));
        $this->assertFalse($user->fresh()->hasVerifiedEmail());

        $valid = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->email)]
        );
        $this->get($valid.'tampered')->assertRedirect(FrontendUrl::to('/verify-email?status=expired'));
        $this->assertFalse($user->fresh()->hasVerifiedEmail());

        $wrongHash = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1('someone-else@example.com')]
        );
        $this->get($wrongHash)->assertRedirect(FrontendUrl::to('/verify-email?status=invalid'));
        $this->assertFalse($user->fresh()->hasVerifiedEmail());

        $missingUser = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => 999999, 'hash' => sha1($user->email)]
        );
        $this->get($missingUser)->assertRedirect(FrontendUrl::to('/verify-email?status=invalid'));
    }

    public function test_verification_verify_route_is_rate_limited(): void
    {
        $user = User::factory()->unverified()->create();
        $url = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->email)]
        );

        for ($i = 0; $i < 15; $i++) {
            $this->get($url)->assertRedirect(FrontendUrl::to('/login?verified=1'));
        }

        $this->get($url)->assertRedirect(FrontendUrl::to('/verify-email?status=failed'));
    }

    public function test_resend_sends_notification_only_for_unverified_users_with_uniform_response(): void
    {
        Notification::fake();

        $unverified = User::factory()->unverified()->create(['email' => 'unverified@example.com']);
        $verified = User::factory()->create(['email' => 'verified@example.com']);
        $expectedMessage = 'If an unverified account exists for that email, a verification link has been sent.';

        $this->postJson('/api/email/verification-notification', ['email' => 'UNVERIFIED@example.com'])
            ->assertOk()
            ->assertExactJson(['message' => $expectedMessage]);
        Notification::assertSentToTimes($unverified, VerifyEmailNotification::class, 1);

        $this->postJson('/api/email/verification-notification', ['email' => $verified->email])
            ->assertOk()
            ->assertExactJson(['message' => $expectedMessage]);
        Notification::assertNotSentTo($verified, VerifyEmailNotification::class);

        $this->postJson('/api/email/verification-notification', ['email' => 'unknown@example.com'])
            ->assertOk()
            ->assertExactJson(['message' => $expectedMessage]);

        $this->postJson('/api/email/verification-notification', ['email' => 'not-an-email'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_resend_keeps_the_uniform_response_when_the_email_fails(): void
    {
        Notification::shouldReceive('send')
            ->once()
            ->andThrow(new \RuntimeException('SMTP down'));

        User::factory()->unverified()->create(['email' => 'unverified@example.com']);

        $this->postJson('/api/email/verification-notification', ['email' => 'unverified@example.com'])
            ->assertOk()
            ->assertExactJson(['message' => 'If an unverified account exists for that email, a verification link has been sent.']);
    }

    public function test_resend_is_rate_limited_after_3_attempts_per_minute_per_email(): void
    {
        Notification::fake();

        for ($i = 0; $i < 3; $i++) {
            $this->postJson('/api/email/verification-notification', ['email' => 'a@example.com'])
                ->assertOk();
        }

        $this->postJson('/api/email/verification-notification', ['email' => 'A@example.com'])
            ->assertStatus(429);

        // Different email on the same IP has its own 3/min bucket.
        $this->postJson('/api/email/verification-notification', ['email' => 'b@example.com'])
            ->assertOk();
    }

    public function test_google_signup_and_email_linking_verify_email_automatically(): void
    {
        $service = app(GoogleAuthService::class);
        $nonce = 'browser-secret-nonce';
        $nonceHash = hash('sha256', $nonce);

        // 1. New Google user
        $newGoogleUser = (new SocialiteUser)->setRaw(['email_verified' => true])
            ->map(['id' => 'g-new', 'name' => 'New Google', 'email' => 'new-google@gmail.com']);
        $code1 = $service->createLoginCode($newGoogleUser, 'Eng', $nonceHash);
        $exchange1 = $service->exchange($code1, $nonce);
        $this->assertSame('needs_signup', $exchange1['status']);
        $completed = $service->completeSignup($exchange1['signup_token'], 'female');
        $this->assertTrue($completed['user']->fresh()->hasVerifiedEmail());

        // 2. Existing unverified email/password user linked via Google
        $unverified = User::factory()->unverified()->create(['email' => 'victim@gmail.com']);
        $unverified->createToken('old-token');

        $existingGoogleUser = (new SocialiteUser)->setRaw(['email_verified' => true])
            ->map(['id' => 'g-owner', 'name' => 'Real Owner', 'email' => 'Victim@Gmail.com']);
        $code2 = $service->createLoginCode($existingGoogleUser, 'Eng', $nonceHash);
        $exchange2 = $service->exchange($code2, $nonce);

        $this->assertSame('logged_in', $exchange2['status']);
        $this->assertTrue($exchange2['password_removed']);
        $fresh = $unverified->fresh();
        $this->assertTrue($fresh->hasVerifiedEmail());
        $this->assertNull($fresh->password);
        $this->assertSame('g-owner', $fresh->google_id);
        $this->assertSame(1, $fresh->tokens()->count());
    }

    public function test_unverified_token_cannot_access_protected_routes_but_can_logout(): void
    {
        $user = User::factory()->unverified()->create();
        $token = $user->createToken('legacy-token')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/me')
            ->assertStatus(403);

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk();

        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_migration_adds_email_verified_at_and_backfills_existing_users(): void
    {
        $this->assertTrue(Schema::hasColumn('users', 'email_verified_at'));

        $migration = require database_path('migrations/2026_11_26_000000_add_email_verified_at_to_users_table.php');
        $migration->down();
        $this->assertFalse(Schema::hasColumn('users', 'email_verified_at'));

        DB::table('users')->insert([
            'name' => 'Legacy User',
            'email' => 'legacy@example.com',
            'gender' => 'male',
            'password' => bcrypt('password'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $migration->up();

        $this->assertTrue(Schema::hasColumn('users', 'email_verified_at'));
        $legacy = User::where('email', 'legacy@example.com')->firstOrFail();
        $this->assertTrue($legacy->hasVerifiedEmail());
    }

    public function test_real_mail_rendering_succeeds_without_notification_fake(): void
    {
        config(['mail.default' => 'array']);
        Mail::purge('array');

        $this->postJson('/api/register', [
            'name' => 'Aung Aung',
            'email' => 'aung@example.com',
            'password' => 'StrongPass1!',
            'password_confirmation' => 'StrongPass1!',
            'gender' => 'male',
            'language_preference' => 'Bur',
        ])->assertCreated();

        $sent = app('mailer')->getSymfonyTransport()->messages();
        $this->assertCount(1, $sent);

        $body = quoted_printable_decode($sent[0]->toString());
        $this->assertStringContainsString('/auth/email/verify/', $body);
        $this->assertStringContainsString('lang=my', $body);
    }

    public function test_resend_rejects_non_string_email_with_422_instead_of_500(): void
    {
        $this->postJson('/api/email/verification-notification', [
            'email' => ['not-a-string@example.com'],
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors('email');
    }

    public function test_burmese_user_verification_redirects_preserve_lang_my(): void
    {
        $user = User::factory()->unverified()->create([
            'language_preference' => 'Bur',
        ]);

        $validUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->email), 'lang' => 'my']
        );
        $this->get($validUrl)->assertRedirect(FrontendUrl::to('/login?verified=1&lang=my'));

        $expiredUrl = URL::temporarySignedRoute(
            'verification.verify',
            now()->subMinute(),
            ['id' => $user->id, 'hash' => sha1($user->email), 'lang' => 'my']
        );
        $this->get($expiredUrl)->assertRedirect(FrontendUrl::to('/verify-email?status=expired&lang=my'));
    }

    public function test_login_reports_has_health_profile_flag(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'password',
        ])
            ->assertOk()
            ->assertJson(['has_health_profile' => false]);

        HealthProfile::create([
            'user_id' => $user->id,
            'consent' => true,
            'consent_at' => now(),
            'sections' => ['body' => ['birth_year' => 1990]],
            'section_dates' => ['body' => now()->toIso8601String()],
        ]);

        $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'password',
        ])
            ->assertOk()
            ->assertJson(['has_health_profile' => true]);
    }
}
