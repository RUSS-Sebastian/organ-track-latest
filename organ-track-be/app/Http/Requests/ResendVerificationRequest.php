<?php

namespace App\Http\Requests;

use App\Support\EmailRules;
use Illuminate\Foundation\Http\FormRequest;

class ResendVerificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => EmailRules::basic(),
        ];
    }

    public function messages(): array
    {
        return EmailRules::messages();
    }
}
