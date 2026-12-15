<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ChangePasswordRequest;
use App\Models\User;
use App\Services\AuthTokenService;
use App\Services\EmailVerificationService;
use App\Services\PasswordService;
use App\Support\EmailRules;
use App\Support\PasswordRules;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function register(Request $request, EmailVerificationService $verification)
    {
        if (is_string($request->input('email'))) {
            $request->merge(['email' => Str::lower(trim($request->input('email')))]);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => EmailRules::unique(),
            'password' => PasswordRules::strong(),
            'gender' => 'required|in:male,female',
            'language_preference' => 'sometimes|in:Eng,Bur',
        ], EmailRules::messages() + ['password.regex' => PasswordRules::MESSAGE_REGEX]);

        $user = new User([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'gender' => $validated['gender'],
        ]);
        if (isset($validated['language_preference'])) {
            $user->language_preference = $validated['language_preference'];
        }
        $user->save();

        // The account is already saved, so a mail failure must not fail the request:
        // retrying would be refused as "email taken". The user can resend instead.
        $emailSent = true;
        try {
            $verification->send($user);
        } catch (\Throwable $e) {
            $emailSent = false;
            // Class only: mail errors can contain addresses or credentials.
            Log::error('Verification email failed', ['user_id' => $user->id, 'exception' => $e::class]);
        }

        return response()->json([
            'message' => 'User registered successfully. Please verify your email.',
            'requires_verification' => true,
            'verification_email_sent' => $emailSent,
            'user' => $user,
        ], 201);
    }




    // LOGIN
    public function login(Request $request, AuthTokenService $tokens)
{
    $credentials = $request->validate([
        'email' => EmailRules::basic(),
        'password' => 'required',
    ], EmailRules::messages());

    $user = User::whereRaw('LOWER(email) = ?', [Str::lower(trim($credentials['email']))])->first();

    if (!$user || $user->password === null || !Hash::check($credentials['password'], $user->password)) {
        return response()->json(['message' => 'Invalid credentials'], 401);
    }

    if (!$user->hasVerifiedEmail()) {
        return response()->json([
            'message' => 'Please verify your email address before logging in.',
            'code' => 'email_not_verified',
        ], 403);
    }

    // create a token for API access
    $token = $tokens->issue($user);


    return response()->json([
        'user' => $user,
        'token' => $token,
        'has_health_profile' => $user->healthProfile()->exists(),
    ]);
}


    // LOGOUT
public function logout(Request $request)
{
    $user = $request->user();

    if (!$user) {
        return response()->json([
            'message' => 'Unauthenticated'
        ], 401);
    }

    if ($user->currentAccessToken()) {
        $user->currentAccessToken()->delete();
    }

    return response()->json([
        'message' => 'Logged out successfully'
    ]);
}


    // PROFILE (Protected)
    public function profile(Request $request)
{
    $user = $request->user();

    return response()->json([
        'id' => $user->id,
        'name' => $user->name,
        'email' => $user->email,
        'gender' => $user->gender,
        'image' => $user->image ? asset('storage/' . $user->image) : null,
    ]);
}

    // UPDATE PROFILE (name & gender only; password changes go through updatePassword)
    public function updateProfile(Request $request)
    {
        try {
            $user = $request->user();

            $request->validate([
                'name' => 'sometimes|string|max:255',
                'gender' => 'sometimes|in:male,female',
                'password' => 'prohibited',
            ], [
                'password.prohibited' => 'Use PUT /api/profile/password to change your password.',
            ]);

            if ($request->has('name')) {
                $user->name = $request->name;
            }

            if ($request->has('gender')) {
                $user->gender = $request->gender;
            }

            $user->save();

            return response()->json([
                'message' => 'Profile updated successfully',
                'user' => $user
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'error' => 'Validation failed',
                'messages' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Profile update failed', [
                'user_id' => $request->user()?->id,
                'error' => get_class($e),
            ]);

            return response()->json([
                'error' => 'Could not update profile.'
            ], 500);
        }
    }

    // UPDATE PASSWORD
    public function updatePassword(ChangePasswordRequest $request, PasswordService $passwords)
    {
        $passwords->update($request->user(), $request->validated('password'));

        return response()->json([
            'message' => 'Password updated successfully.',
        ]);
    }


    // UPDATE IMAGE
    public function updateImage(Request $request)
    {
        try {
            $user = $request->user();

            $request->validate([
                'image' => 'required|image|mimes:jpg,jpeg,png,gif|max:10240',
            ]);

            // Delete old image if exists
            if ($user->image && Storage::disk('public')->exists($user->image)) {
                Storage::disk('public')->delete($user->image);
            }

            // Store new image
            $imagePath = $request->file('image')->store('profiles', 'public');
            $user->image = $imagePath;
            $user->save();

            return response()->json([
                'message' => 'Image updated successfully',
                'user' => $user
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'error' => 'Validation failed',
                'messages' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            Log::error('Profile image update failed', [
                'user_id' => $request->user()?->id,
                'error' => get_class($e),
            ]);

            return response()->json([
                'error' => 'Could not update image.'
            ], 500);
        }
    }

    
}
