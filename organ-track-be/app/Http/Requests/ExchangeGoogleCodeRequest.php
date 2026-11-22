<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/** POST /api/auth/google/exchange: the one-time code and the starting browser's nonce. */
class ExchangeGoogleCodeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'code' => 'required|string',
            'nonce' => 'required|string',
        ];
    }
}
