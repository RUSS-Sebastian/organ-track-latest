<?php

namespace App\Http\Requests;

use App\Models\EmergencyContact;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEmergencyContactRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'label' => ['required', 'string', 'min:1', 'max:80'],
            // Strictly ASCII digits with optional leading + and spaces/hyphens only.
            // Blocks *, #, ,, ;, letters, and non-ASCII numerals to prevent USSD/DTMF tel: injection.
            'phone' => ['required', 'string', 'max:24', 'regex:/^\+?[0-9][0-9\s\-]{2,19}$/'],
            'category' => ['nullable', 'string', Rule::in(EmergencyContact::CATEGORIES)],
            'note' => ['nullable', 'string', 'max:120'],
        ];
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->phone)) {
            $this->merge(['phone' => trim($this->phone)]);
        }
        if (is_string($this->label)) {
            $this->merge(['label' => trim($this->label)]);
        }
        if (is_string($this->note)) {
            $trimmed = trim($this->note);
            $this->merge(['note' => $trimmed === '' ? null : $trimmed]);
        }
    }
}
