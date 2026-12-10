<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DeleteAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        if ($this->user()?->password !== null) {
            return [
                'current_password' => ['required', 'string', 'current_password'],
            ];
        }

        return [
            'confirm_text' => ['required', 'string', 'in:DELETE'],
        ];
    }

    public function messages(): array
    {
        return [
            'current_password.current_password' => 'Current password is incorrect.',
            'confirm_text.in' => 'Please type DELETE to confirm account deletion.',
        ];
    }
}
