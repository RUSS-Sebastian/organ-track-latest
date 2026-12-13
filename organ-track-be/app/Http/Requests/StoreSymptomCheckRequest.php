<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreSymptomCheckRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'checked_date' => ['nullable', 'date_format:Y-m-d'],
            'area_ids' => ['nullable', 'array', 'max:2'],
            'area_ids.*' => ['string', 'max:40'],
            'topic_ids' => ['nullable', 'array', 'max:4'],
            'topic_ids.*' => ['string', 'max:40'],
            'emergency_check_ids' => ['nullable', 'array', 'max:20'],
            'emergency_check_ids.*' => ['string', 'max:40'],
            'urgent_check_ids' => ['nullable', 'array', 'max:20'],
            'urgent_check_ids.*' => ['string', 'max:40'],
            'emergency_not_sure' => ['nullable', 'boolean'],
            'urgent_not_sure' => ['nullable', 'boolean'],
            'emergency_short_circuit' => ['nullable', 'boolean'],
            'duration' => ['nullable', 'string', Rule::in(['today', '2_6_days', '1_2_weeks', 'over_2_weeks'])],
            'severity' => ['nullable', 'string', Rule::in(['mild', 'moderate', 'severe'])],
            'trend' => ['nullable', 'string', Rule::in(['getting_better', 'staying_same', 'getting_worse', 'better_then_worse'])],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($v) {
            $topics = $this->input('topic_ids', []);
            $emergencies = $this->input('emergency_check_ids', []);
            if ((! is_array($topics) || $topics === []) && (! is_array($emergencies) || $emergencies === [])) {
                $v->errors()->add('topic_ids', 'Please select at least one symptom or emergency sign.');
            }
        });
    }
}
