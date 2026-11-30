<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class EmailVerificationService
{
    public function send(User $user): void
    {
        if ($user->hasVerifiedEmail()) {
            return;
        }

        $user->sendEmailVerificationNotification();
    }

    /**
     * Verify a user's email address against the link hash.
     *
     * @return 'verified'|'already_verified'|'invalid'
     */
    public function verify(int $userId, string $hash): string
    {
        $user = User::find($userId);
        if (! $user) {
            return 'invalid';
        }

        if (! hash_equals(sha1($user->getEmailForVerification()), $hash)) {
            return 'invalid';
        }

        if ($user->hasVerifiedEmail()) {
            return 'already_verified';
        }

        $user->markEmailAsVerified();

        return 'verified';
    }

    public function languageFor(int $userId): ?string
    {
        $user = User::find($userId);

        return $user?->language_preference === 'Bur' ? 'my' : null;
    }

    public function resendByEmail(string $email): void
    {
        $normalized = Str::lower(trim($email));
        $user = User::whereRaw('LOWER(email) = ?', [$normalized])->first();

        if (! $user || $user->hasVerifiedEmail()) {
            return;
        }

        // Only unverified accounts reach this point, so an error response here
        // would reveal that the account exists. Log it and answer as usual.
        try {
            $this->send($user);
        } catch (\Throwable $e) {
            // Class only: mail errors can contain addresses or credentials.
            Log::error('Verification email failed', ['user_id' => $user->id, 'exception' => $e::class]);
        }
    }
}
