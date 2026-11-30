<?php

namespace App\Services;

use App\Models\User;
use App\Notifications\GoogleAccountPasswordNotification;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class PasswordResetService
{
    public function sendLink(string $email): void
    {
        $user = $this->findUser($email);

        if (! $user) {
            return;
        }

        // Any failure here would reveal that the account exists, so log it and answer as usual.
        try {
            if ($user->password === null) {
                $user->notify(new GoogleAccountPasswordNotification);

                return;
            }

            // The status is ignored on purpose: a throttled request must look like any other.
            Password::sendResetLink(['email' => $user->email]);
        } catch (\Throwable $e) {
            // Class only: mail errors can contain addresses or credentials.
            Log::error('Password reset email failed', ['user_id' => $user->id, 'exception' => $e::class]);
        }
    }

    /**
     * Set a new password when the token is valid. Returns false for any invalid
     * token, unknown email or Google-only account, so callers cannot tell them apart.
     */
    public function reset(string $email, string $token, string $password): bool
    {
        $user = $this->findUser($email);
        $applied = false;

        // Every request goes through the broker, which runs in a fixed-time box, so
        // unknown emails and Google-only accounts take as long as real ones.
        $status = Password::reset(
            ['email' => $user?->email ?? Str::lower(trim($email)), 'token' => $token, 'password' => $password],
            function (User $user, string $password) use (&$applied) {
                // Google-only accounts never get a password through this flow.
                if ($user->password === null) {
                    return;
                }

                DB::transaction(function () use ($user, $password) {
                    $user->password = Hash::make($password);
                    $user->remember_token = Str::random(60);

                    // Opening the emailed link proves the user controls the address.
                    if (! $user->hasVerifiedEmail()) {
                        $user->markEmailAsVerified();
                    }

                    $user->save();
                    $user->tokens()->delete();

                    event(new PasswordReset($user));
                });

                $applied = true;
            }
        );

        return $status === Password::PASSWORD_RESET && $applied;
    }

    private function findUser(string $email): ?User
    {
        return User::whereRaw('LOWER(email) = ?', [Str::lower(trim($email))])->first();
    }
}
