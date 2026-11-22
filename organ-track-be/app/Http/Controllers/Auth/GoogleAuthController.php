<?php

namespace App\Http\Controllers\Auth;

use App\Exceptions\GoogleAccountConflict;
use App\Http\Controllers\Controller;
use App\Http\Requests\CompleteGoogleSignupRequest;
use App\Services\GoogleAuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Throwable;

class GoogleAuthController extends Controller
{
    public function redirect(Request $request)
    {
        $request->session()->put('google_lang', $request->query('lang') === 'my' ? 'Bur' : 'Eng');

        return Socialite::driver('google')
            ->enablePKCE()
            ->scopes(['openid', 'email', 'profile'])
            ->redirect();
    }

    public function callback(Request $request, GoogleAuthService $service): RedirectResponse
    {
        $language = $request->session()->get('google_lang') === 'Bur' ? 'Bur' : 'Eng';
        $lang = $language === 'Bur' ? 'my' : 'en';

        if ($request->query->has('error')) {
            return $this->failure('cancelled', $lang);
        }

        try {
            $googleUser = Socialite::driver('google')->enablePKCE()->user();
            $code = $service->createLoginCode($googleUser, $language);
        } catch (InvalidStateException) {
            return $this->failure('expired', $lang);
        } catch (GoogleAccountConflict) {
            return $this->failure('failed', $lang);
        } catch (Throwable $e) {
            report($e);

            return $this->failure('failed', $lang);
        }

        if ($code === null) {
            return $this->failure('unverified', $lang);
        }

        return redirect()->away(config('app.frontend_url').'/auth/google/done?code='.$code.'&lang='.$lang);
    }

    public function exchange(Request $request, GoogleAuthService $service): JsonResponse
    {
        $data = $request->validate(['code' => 'required|string']);

        $result = $service->exchange($data['code']);

        return $result ? response()->json($result) : $this->expired();
    }

    public function complete(CompleteGoogleSignupRequest $request, GoogleAuthService $service): JsonResponse
    {
        $result = $service->completeSignup($request->validated('signup_token'), $request->validated('gender'));

        return $result ? response()->json($result, 201) : $this->expired();
    }

    private function expired(): JsonResponse
    {
        return response()->json(['message' => 'Sign-in expired. Please try again.'], 410);
    }

    private function failure(string $reason, string $lang): RedirectResponse
    {
        return redirect()->away(config('app.frontend_url').'/login?google_error='.$reason.'&lang='.$lang);
    }
}
