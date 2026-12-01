<?php

namespace App\Services;

use App\Models\User;

/**
 * The one place that decides how API login tokens are issued and limited.
 * Used by password login and (later) Google sign-in.
 */
class AuthTokenService
{
    public const MAX_TOKENS = 5;

    public const LIFETIME_DAYS = 7;

    /** Create a token, drop the user's expired ones, keep only the newest MAX_TOKENS. */
    public function issue(User $user): string
    {
        $token = $user->createToken('api-token', [], now()->addDays(self::LIFETIME_DAYS));

        $user->tokens()->where('expires_at', '<', now())->delete();

        $keep = $user->tokens()->orderByDesc('id')->limit(self::MAX_TOKENS)->pluck('id');
        $user->tokens()->whereNotIn('id', $keep)->delete();

        return $token->plainTextToken;
    }
}
