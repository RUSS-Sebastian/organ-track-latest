<?php

namespace App\Services;

use App\Exceptions\GoogleAccountConflict;
use App\Models\User;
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

    private function resolve(string $googleId, string $email, string $name, string $language): array
    {
        $byGoogleId = User::where('google_id', $googleId)->first();
        if ($byGoogleId) {
            return ['user_id' => $byGoogleId->id, 'password_removed' => false];
        }

        $byEmail = User::whereRaw('LOWER(email) = ?', [$email])->first();
        if ($byEmail) {
            if ($byEmail->google_id !== null) {
                throw new GoogleAccountConflict;
            }

            DB::transaction(function () use ($byEmail, $googleId) {
                $byEmail->forceFill(['google_id' => $googleId, 'password' => null])->save();
                $byEmail->tokens()->delete();
            });

            return ['user_id' => $byEmail->id, 'password_removed' => true];
        }

        return ['signup' => [
            'google_id' => $googleId,
            'name' => $name,
            'email' => $email,
            'language' => $language,
        ]];
    }
}
