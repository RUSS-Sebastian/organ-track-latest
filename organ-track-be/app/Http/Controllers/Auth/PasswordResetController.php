<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\ForgotPasswordRequest;
use App\Services\PasswordResetService;
use Illuminate\Http\JsonResponse;

class PasswordResetController extends Controller
{
    public const GENERIC_MESSAGE = 'If an account exists for that email, we have sent instructions to reset the password.';

    public function sendLink(ForgotPasswordRequest $request, PasswordResetService $resets): JsonResponse
    {
        $resets->sendLink($request->validated('email'));

        return response()->json(['message' => self::GENERIC_MESSAGE]);
    }
}
