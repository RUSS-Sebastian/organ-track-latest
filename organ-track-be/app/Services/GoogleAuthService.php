<?php

namespace App\Services;

use App\Exceptions\GoogleAccountConflict;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Socialite\Contracts\User as GoogleUser;

class GoogleAuthService
{
    /** Seconds a one-time login code stays valid. */
    public const CODE_TTL = 120;

    /** Seconds a signup token stays valid (15 minutes). */
    public const SIGNUP_TTL = 900;

    /**
     * Keep the Google identity under a one-time login code (CODE_TTL seconds, in the cache).
     * Nothing is written to the database here: matching and linking happen at exchange,
     * in the browser that holds the nonce. Returns null when Google has not verified the email.
     */
    public function createLoginCode(GoogleUser $googleUser, string $language, string $nonceHash): ?string
    {
        $raw = (array) ($googleUser->user ?? []);
        if (($raw['email_verified'] ?? false) !== true) {
            return null;
        }

        $payload = [
            'google' => [
                'id' => (string) $googleUser->getId(),
                'name' => (string) $googleUser->getName(),
                'email' => Str::lower((string) $googleUser->getEmail()),
            ],
            'language' => $language === 'Bur' ? 'Bur' : 'Eng',
            'nonce_hash' => $nonceHash,
        ];

        $code = Str::random(48);
        Cache::put('google_code:'.hash('sha256', $code), $payload, self::CODE_TTL);

        return $code;
    }

    /**
     * Exchange a one-time login code. The code is used up by any attempt. Returns null when
     * the code is unknown, expired, used, or the nonce is not the one of the starting browser.
     *
     * @return array{status:string,...}|null
     *
     * @throws GoogleAccountConflict when the email belongs to an account linked to another Google id
     */
    public function exchange(string $code, string $nonce): ?array
    {
        $payload = $this->consume('google_code', $code);
        if (! is_array($payload) || ! hash_equals((string) ($payload['nonce_hash'] ?? ''), hash('sha256', $nonce))) {
            return null;
        }

        $google = $payload['google'];
        $existing = $this->resolveExisting($google['id'], $google['email']);
        if ($existing) {
            return $this->loggedIn($existing['user'], $existing['password_removed']);
        }

        $token = Str::random(48);
        Cache::put('google_signup:'.hash('sha256', $token), [
            'google_id' => $google['id'],
            'name' => $google['name'],
            'email' => $google['email'],
            'language' => $payload['language'],
        ], self::SIGNUP_TTL);

        return [
            'status' => 'needs_signup',
            'signup_token' => $token,
            'name' => $google['name'],
            'email' => $google['email'],
        ];
    }

    /**
     * Finish sign-up with a signup token. A language sent by the page wins over the cached one.
     * Returns null when the token is unknown, expired, used, or the email now belongs to
     * another Google account.
     */
    public function completeSignup(string $signupToken, string $gender, ?string $language = null): ?array
    {
        $signup = $this->consume('google_signup', $signupToken);
        if (! is_array($signup)) {
            return null;
        }

        try {
            $existing = $this->resolveExisting($signup['google_id'], $signup['email']);
        } catch (GoogleAccountConflict) {
            return null;
        }

        if ($existing) {
            return $this->loggedIn($existing['user'], $existing['password_removed']);
        }

        $user = new User(['name' => $signup['name'], 'email' => $signup['email'], 'gender' => $gender]);
        try {
            $user->forceFill([
                'google_id' => $signup['google_id'],
                'password' => null,
                'email_verified_at' => now(),
                'language_preference' => $language ?? $signup['language'],
            ])->save();
        } catch (UniqueConstraintViolationException) {
            return null;
        }

        return $this->loggedIn($user, false);
    }

    /** Read and delete a single-use cache entry under a lock; null if missing or already being consumed. */
    private function consume(string $prefix, string $secret): mixed
    {
        $hash = hash('sha256', $secret);

        return Cache::lock($prefix.'_lock:'.$hash, 10)->get(fn () => Cache::pull($prefix.':'.$hash));
    }

    private function loggedIn(User $user, bool $passwordRemoved): array
    {
        return [
            'status' => 'logged_in',
            'user' => $user,
            'token' => app(AuthTokenService::class)->issue($user),
            'password_removed' => $passwordRemoved,
        ];
    }

    /**
     * Find (or link by email) the user for this Google identity; null when there is none.
     * Linking sets google_id, removes the password and deletes all of the user's tokens.
     *
     * @return array{user:User,password_removed:bool}|null
     */
    private function resolveExisting(string $googleId, string $email): ?array
    {
        $byGoogleId = User::where('google_id', $googleId)->first();
        if ($byGoogleId) {
            return ['user' => $byGoogleId, 'password_removed' => false];
        }

        $byEmail = User::whereRaw('LOWER(email) = ?', [$email])->first();
        if (! $byEmail) {
            return null;
        }

        if ($byEmail->google_id !== null) {
            throw new GoogleAccountConflict;
        }

        DB::transaction(function () use ($byEmail, $googleId) {
            $byEmail->forceFill([
                'google_id' => $googleId,
                'password' => null,
                'email_verified_at' => $byEmail->email_verified_at ?? now(),
            ])->save();
            $byEmail->tokens()->delete();
        });

        return ['user' => $byEmail, 'password_removed' => true];
    }
}
