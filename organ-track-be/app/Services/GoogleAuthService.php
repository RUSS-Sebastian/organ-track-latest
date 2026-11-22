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
    /**
     * Resolve the Google user to a one-time login code (60 s, stored in the cache).
     * Returns null when Google has not verified the email address.
     */
    public function createLoginCode(GoogleUser $googleUser, string $language): ?string
    {
        $raw = (array) ($googleUser->user ?? []);
        if (($raw['email_verified'] ?? false) !== true) {
            return null;
        }

        $googleId = (string) $googleUser->getId();
        $email = Str::lower((string) $googleUser->getEmail());

        $payload = $this->resolve($googleId, $email, (string) $googleUser->getName(), $language);

        $code = Str::random(48);
        Cache::put('google_code:'.hash('sha256', $code), $payload, 60);

        return $code;
    }

    /**
     * Exchange a one-time login code. Returns null when the code is unknown, expired or used.
     *
     * @return array{status:string,...}|null
     */
    public function exchange(string $code): ?array
    {
        $payload = $this->consume('google_code', $code);
        if (! is_array($payload)) {
            return null;
        }

        if (isset($payload['user_id'])) {
            $user = User::find($payload['user_id']);
            if (! $user) {
                return null;
            }

            return $this->loggedIn($user, (bool) $payload['password_removed']);
        }

        $signup = $payload['signup'];
        $token = Str::random(48);
        Cache::put('google_signup:'.hash('sha256', $token), $signup, 900);

        return [
            'status' => 'needs_signup',
            'signup_token' => $token,
            'name' => $signup['name'],
            'email' => $signup['email'],
        ];
    }

    /**
     * Finish sign-up with a signup token. Returns null when the token is unknown, expired,
     * used, or the email now belongs to another Google account.
     */
    public function completeSignup(string $signupToken, string $gender): ?array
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
            return $this->loggedIn(User::findOrFail($existing['user_id']), $existing['password_removed']);
        }

        $user = new User(['name' => $signup['name'], 'email' => $signup['email'], 'gender' => $gender]);
        try {
            $user->forceFill([
                'google_id' => $signup['google_id'],
                'password' => null,
                'language_preference' => $signup['language'],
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

    private function resolve(string $googleId, string $email, string $name, string $language): array
    {
        return $this->resolveExisting($googleId, $email) ?? ['signup' => [
            'google_id' => $googleId,
            'name' => $name,
            'email' => $email,
            'language' => $language,
        ]];
    }

    /** Find (or link by email) the user for this Google identity; null when there is none. */
    private function resolveExisting(string $googleId, string $email): ?array
    {
        $byGoogleId = User::where('google_id', $googleId)->first();
        if ($byGoogleId) {
            return ['user_id' => $byGoogleId->id, 'password_removed' => false];
        }

        $byEmail = User::whereRaw('LOWER(email) = ?', [$email])->first();
        if (! $byEmail) {
            return null;
        }

        if ($byEmail->google_id !== null) {
            throw new GoogleAccountConflict;
        }

        DB::transaction(function () use ($byEmail, $googleId) {
            $byEmail->forceFill(['google_id' => $googleId, 'password' => null])->save();
            $byEmail->tokens()->delete();
        });

        return ['user_id' => $byEmail->id, 'password_removed' => true];
    }
}
