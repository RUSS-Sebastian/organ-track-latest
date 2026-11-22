<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CompleteGoogleSignupRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'signup_token' => 'required|string',
            'gender' => 'required|in:male,female',
            'agree' => 'accepted',
            'language' => 'nullable|in:Eng,Bur',
        ];
    }
}
