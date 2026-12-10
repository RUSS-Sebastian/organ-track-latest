<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdatePreferencesRequest;
use Illuminate\Http\Request;

class MeController extends Controller
{
    /**
     * GET /api/me
     * Returns current user info (id, name, email, gender, language, preferences, photo URL)
     */
    public function me(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'id'                   => $user->id,
            'name'                 => $user->name,
            'email'                => $user->email,
            'gender'               => $user->gender,
            'language_preference'  => $user->language_preference,
            'day_reset_hour'       => (int) ($user->day_reset_hour ?? 0),
            'privacy_mask_default' => (bool) ($user->privacy_mask_default ?? false),
            // Same URL as GET /profile, so the app shell can show the photo.
            'image'                => $user->image ? asset('storage/' . $user->image) : null,
            'google_connected'     => $user->google_id !== null,
            'has_password'         => $user->password !== null,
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

    public function updatePreferences(UpdatePreferencesRequest $request)
    {
        $user = $request->user();
        $validated = $request->validated();

        if (array_key_exists('day_reset_hour', $validated)) {
            $user->day_reset_hour = (int) $validated['day_reset_hour'];
        }

        if (array_key_exists('privacy_mask_default', $validated)) {
            $user->privacy_mask_default = (bool) $validated['privacy_mask_default'];
        }

        $user->save();

        return response()->json([
            'message'              => 'Preferences updated successfully.',
            'day_reset_hour'       => (int) ($user->day_reset_hour ?? 0),
            'privacy_mask_default' => (bool) ($user->privacy_mask_default ?? false),
        ]);
    }
}
