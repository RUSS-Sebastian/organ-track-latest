<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Validates an authenticated password change request.
 */
class ChangePasswordRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        if ($this->user()?->password === null) {
            return [];
        }

        return [
            'current_password' => ['required', 'string', 'current_password'],
            'password' => [
                'required',
                'string',
                'min:8',
                'confirmed',
                'different:current_password',
                'regex:/[A-Z]/',
                'regex:/[a-z]/',
                'regex:/\d/',
                'regex:/[@$!%*?&]/',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'password.different' => 'The new password must be different from your current password.',
            'password.regex' => 'The password must include uppercase, lowercase, a number, and a symbol (@$!%*?&).',
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator) {
                // Accounts created or linked via Google have no password to verify or change.
                if ($this->user()?->password === null) {
                    $validator->errors()->add('password', 'This account signs in with Google.');
                }
            },
        ];
    }
}
