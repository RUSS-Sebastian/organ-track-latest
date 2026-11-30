<?php

namespace App\Support;

/**
 * Password strength rules shared by every request that sets a new password.
 */
class PasswordRules
{
    public const MESSAGE_REGEX = 'The password must include uppercase, lowercase, a number, and a symbol (@$!%*?&).';

    public static function strong(): array
    {
        return [
            'required',
            'string',
            'min:8',
            'confirmed',
            'regex:/[A-Z]/',
            'regex:/[a-z]/',
            'regex:/\d/',
            'regex:/[@$!%*?&]/',
        ];
    }
}
