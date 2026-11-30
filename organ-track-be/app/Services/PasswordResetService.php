<?php

namespace App\Services;

use App\Models\User;
use App\Notifications\GoogleAccountPasswordNotification;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class PasswordResetService
{
    public function sendLink(string $email): void
    {
        $normalized = Str::lower(trim($email));
        $user = User::whereRaw('LOWER(email) = ?', [$normalized])->first();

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
}
