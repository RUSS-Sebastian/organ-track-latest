<?php

namespace App\Http\Requests;

use App\Support\EmailRules;
use App\Support\PasswordRules;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates a password reset made with an emailed token.
 */
class ResetPasswordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => EmailRules::basic(),
            'token' => ['required', 'string'],
            'password' => PasswordRules::strong(),
        ];
    }

    public function messages(): array
    {
        return [
            ...EmailRules::messages(),
            'password.regex' => PasswordRules::MESSAGE_REGEX,
        ];
    }
}
