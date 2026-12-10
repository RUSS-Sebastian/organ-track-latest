<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePreferencesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'day_reset_hour' => ['sometimes', 'integer', 'min:0', 'max:23'],
            'privacy_mask_default' => ['sometimes', 'boolean'],
        ];
    }
}
