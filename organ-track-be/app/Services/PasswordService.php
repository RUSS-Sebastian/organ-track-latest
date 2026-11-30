<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

/**
 * Updates a user's password and revokes all of their other active API tokens.
 */
class PasswordService
{
    public function update(User $user, string $newPassword): void
    {
        DB::transaction(function () use ($user, $newPassword) {
            $user->password = Hash::make($newPassword);
            $user->save();

            // Keep only the persisted token making this request; transient test tokens have no id.
            $currentToken = $user->currentAccessToken();
            $currentTokenId = $currentToken instanceof PersonalAccessToken ? $currentToken->id : null;

            $tokens = $user->tokens();
            if ($currentTokenId !== null) {
                $tokens->where('id', '!=', $currentTokenId);
            }
            $tokens->delete();
        });
    }
}
