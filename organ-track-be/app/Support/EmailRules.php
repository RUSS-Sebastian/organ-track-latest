<?php

namespace App\Support;

/**
 * Email rules shared by every endpoint that accepts an address.
 *
 * The address can end up in a mail header (verification and reset mail), so
 * reject the characters that would let a caller inject one: CR, LF and NUL.
 * Laravel's "email" rule and Symfony Mime also reject these since the
 * 2026-12 dependency update; this keeps the guarantee in the app itself.
 */
class EmailRules
{
    public const MESSAGE_NO_CONTROL_CHARS = 'The email address contains invalid characters.';

    public static function basic(): array
    {
        return [
            'required',
            'string',
            'email',
            'not_regex:/[\r\n\x00]/',
        ];
    }

    public static function unique(): array
    {
        return [
            ...self::basic(),
            'unique:users',
        ];
    }

    /** Validation messages for the rules above. */
    public static function messages(): array
    {
        return [
            'email.not_regex' => self::MESSAGE_NO_CONTROL_CHARS,
        ];
    }
}
