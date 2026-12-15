<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\Log;

/**
 * Answers submitted from the daily or the symptom questionnaire.
 */
class SubmitAnswersRequest extends FormRequest
{
    public function authorize(): bool
    {
        // The routes are already behind auth:sanctum.
        return true;
    }

    public function rules(): array
    {
        return [
            'answers' => ['required', 'array', 'min:1'],
        ];
    }

    /**
     * Keep the API's existing contract: a missing or empty `answers` is a
     * 400 with this message, not Laravel's default 422.
     */
    protected function failedValidation(Validator $validator): void
    {
        Log::warning('Answer submission rejected: no answers provided', ['user_id' => $this->user()?->id]);

        throw new HttpResponseException(response()->json(['message' => 'No answers provided'], 400));
    }
}
