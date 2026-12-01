<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\ResendVerificationRequest;
use App\Services\EmailVerificationService;
use App\Services\FrontendUrl;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class EmailVerificationController extends Controller
{
    public function verify(Request $request, string $id, string $hash, EmailVerificationService $verification): RedirectResponse
    {
        $langSuffix = $request->query('lang') === 'my' ? '&lang=my' : '';

        if (! $request->hasValidSignature()) {
            return redirect()->away(FrontendUrl::to('/verify-email?status=expired'.$langSuffix));
        }

        if (! ctype_digit($id)) {
            return redirect()->away(FrontendUrl::to('/verify-email?status=invalid'.$langSuffix));
        }

        $status = $verification->verify((int) $id, $hash);

        if ($status === 'invalid') {
            return redirect()->away(FrontendUrl::to('/verify-email?status=invalid'.$langSuffix));
        }

        $verifiedLang = $verification->languageFor((int) $id) === 'my' || $request->query('lang') === 'my'
            ? '&lang=my'
            : '';

        return redirect()->away(FrontendUrl::to('/login?verified=1'.$verifiedLang));
    }

    public function resend(ResendVerificationRequest $request, EmailVerificationService $verification): JsonResponse
    {
        $verification->resendByEmail($request->validated('email'));

        return response()->json([
            'message' => 'If an unverified account exists for that email, a verification link has been sent.',
        ]);
    }
}
