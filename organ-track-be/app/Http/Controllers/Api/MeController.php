<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class MeController extends Controller
{
    /**
     * GET /api/me
     * Returns current user info (id, name, email, gender, language, photo URL)
     */
    public function me(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'id'                  => $user->id,
            'name'                => $user->name,
            'email'               => $user->email,
            'gender'              => $user->gender,
            'language_preference' => $user->language_preference,
            // Same URL as GET /profile, so the app shell can show the photo.
            'image'               => $user->image ? asset('storage/' . $user->image) : null,
            'google_connected'    => $user->google_id !== null,
            'has_password'        => $user->password !== null,
        ]);
    }

    public function updateLanguage(Request $request)
    {
        $user = $request->user(); // authenticated user

        $validated = $request->validate([
            'language_preference' => 'required|in:Eng,Bur',
        ]);

        $user->language_preference = $validated['language_preference'];
        $user->save();

        return response()->json([
            'message' => 'Language preference updated successfully.',
            'language_preference' => $user->language_preference,
        ]);
    }
}
