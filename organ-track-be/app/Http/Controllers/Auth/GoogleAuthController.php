<?php

namespace App\Http\Controllers\Auth;

use App\Exceptions\GoogleAccountConflict;
use App\Http\Controllers\Controller;
use App\Http\Requests\CompleteGoogleSignupRequest;
use App\Http\Requests\ExchangeGoogleCodeRequest;
use App\Services\FrontendUrl;
use App\Services\GoogleAuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Throwable;

class GoogleAuthController extends Controller
{
    public function redirect(Request $request)
    {
        $lang = $request->query('lang') === 'my' ? 'my' : 'en';

        if (blank(config('services.google.client_id')) || blank(config('services.google.client_secret'))) {
            Log::warning('Google sign-in is not configured: GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is empty.');

            return $this->failure('failed', $lang);
        }

        // Start on the host Google calls back, so the session (state, PKCE, nonce) is there.
        $callbackOrigin = $this->origin((string) config('services.google.redirect'));
        if ($callbackOrigin !== null && $callbackOrigin !== $this->origin($request->getSchemeAndHttpHost())) {
            return redirect()->away($callbackOrigin.$request->getRequestUri());
        }

        $nonce = $request->query('nonce');
        if (! is_string($nonce) || ! preg_match('/^[a-f0-9]{64}$/', $nonce)) {
            return $this->failure('failed', $lang);
        }

        $request->session()->put('google_lang', $lang === 'my' ? 'Bur' : 'Eng');
        $request->session()->put('google_nonce', $nonce);

        return Socialite::driver('google')
            ->enablePKCE()
            ->scopes(['openid', 'email', 'profile'])
            ->redirect();
    }

    public function callback(Request $request, GoogleAuthService $service): RedirectResponse
    {
        $language = $request->session()->pull('google_lang') === 'Bur' ? 'Bur' : 'Eng';
        $nonceHash = $request->session()->pull('google_nonce');
        $lang = $language === 'Bur' ? 'my' : 'en';

        if ($request->query->has('error')) {
            return $this->failure($request->query('error') === 'access_denied' ? 'cancelled' : 'failed', $lang);
        }

        // No nonce: this browser did not start sign-in here, or its session ran out.
        if (! is_string($nonceHash)) {
            return $this->failure('expired', $lang);
        }

        try {
            $googleUser = Socialite::driver('google')->enablePKCE()->user();
        } catch (InvalidStateException) {
            return $this->failure('expired', $lang);
        } catch (Throwable $e) {
            report($e);

            return $this->failure('failed', $lang);
        }

        $code = $service->createLoginCode($googleUser, $language, $nonceHash);
        if ($code === null) {
            return $this->failure('unverified', $lang);
        }

        return redirect()->away(FrontendUrl::to('/auth/google/done?code='.$code.'&lang='.$lang));
    }

    public function exchange(ExchangeGoogleCodeRequest $request, GoogleAuthService $service): JsonResponse
    {
        try {
            $result = $service->exchange($request->validated('code'), $request->validated('nonce'));
        } catch (GoogleAccountConflict) {
            return response()->json(['message' => 'This email is already connected to a different Google account.'], 409);
        }

        return $result ? response()->json($result) : $this->expired();
    }

    public function complete(CompleteGoogleSignupRequest $request, GoogleAuthService $service): JsonResponse
    {
        $result = $service->completeSignup(
            $request->validated('signup_token'),
            $request->validated('gender'),
            $request->validated('language'),
        );

        return $result ? response()->json($result, 201) : $this->expired();
    }

    private function expired(): JsonResponse
    {
        return response()->json(['message' => 'Sign-in expired. Please try again.'], 410);
    }

    private function failure(string $reason, string $lang): RedirectResponse
    {
        return redirect()->away(FrontendUrl::googleError($reason, $lang));
    }

    /** "scheme://host[:port]" in lower case, without the scheme's default port; null if the URL has no host. */
    private function origin(string $url): ?string
    {
        $parts = parse_url($url);
        if (empty($parts['scheme']) || empty($parts['host'])) {
            return null;
        }

        $scheme = strtolower($parts['scheme']);
        $port = $parts['port'] ?? null;
        $defaultPort = ['http' => 80, 'https' => 443][$scheme] ?? null;

        return $scheme.'://'.strtolower($parts['host']).($port && $port !== $defaultPort ? ':'.$port : '');
    }
}
