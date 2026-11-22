<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\AuthTokenService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users',
            // Same minimum as updateProfile and the frontend forms.
            'password' => 'required|string|min:8|confirmed',
            'gender' => 'required|in:male,female',
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'gender' => $validated['gender'],
        ]);

        return response()->json([
            'message' => 'User registered successfully',
            'user' => $user
        ], 201);
    }




    // LOGIN
    public function login(Request $request, AuthTokenService $tokens)
{
    $credentials = $request->validate([
        'email' => 'required|email',
        'password' => 'required',
    ]);

    $user = User::where('email', $credentials['email'])->first();

    if (!$user || $user->password === null || !Hash::check($credentials['password'], $user->password)) {
        return response()->json(['message' => 'Invalid credentials'], 401);
    }

    // create a token for API access
    $token = $tokens->issue($user);


    return response()->json([
        'user' => $user,
        'token' => $token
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

    // UPDATE PROFILE
    public function updateProfile(Request $request)
    {
        try {
            $user = $request->user();

            $request->validate([
                'name' => 'sometimes|string|max:255',
                'gender' => 'sometimes|in:male,female',
                'password' => 'nullable|string|min:8|confirmed',
            ]);

            // Accounts that sign in with Google have no password to set.
            if ($request->filled('password') && $user->password === null) {
                return response()->json([
                    'error' => 'Validation failed',
                    'messages' => ['password' => ['This account signs in with Google.']],
                ], 422);
            }

            if ($request->has('name')) {
                $user->name = $request->name;
            }

            if ($request->has('gender')) {
                $user->gender = $request->gender;
            }

            // Only update password if user entered one
            $passwordChanged = $request->filled('password');
            if ($passwordChanged) {
                $user->password = Hash::make($request->password);
            }

            $user->save();

            // A new password logs out every other device: revoke all tokens
            // except the one making this request.
            if ($passwordChanged) {
                $user->tokens()
                    ->where('id', '!=', $user->currentAccessToken()->id)
                    ->delete();
            }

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
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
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
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }

    
}
