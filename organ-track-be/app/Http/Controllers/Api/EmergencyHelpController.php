<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEmergencyContactRequest;
use App\Models\EmergencyContact;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

class EmergencyHelpController extends Controller
{
    public function index(): JsonResponse
    {
        $contacts = EmergencyContact::where('user_id', Auth::id())
            ->orderBy('id')
            ->get(['id', 'label', 'phone', 'category', 'note', 'created_at', 'updated_at'])
            ->values()
            ->all();

        return response()->json([
            'contacts' => $contacts,
            'max_contacts' => EmergencyContact::MAX_PER_USER,
        ]);
    }

    public function store(StoreEmergencyContactRequest $request): JsonResponse
    {
        $userId = Auth::id();
        $count = EmergencyContact::where('user_id', $userId)->count();

        if ($count >= EmergencyContact::MAX_PER_USER) {
            return response()->json([
                'message' => 'You can save up to '.EmergencyContact::MAX_PER_USER.' emergency numbers.',
                'errors' => [
                    'phone' => ['Maximum of '.EmergencyContact::MAX_PER_USER.' emergency contacts reached.'],
                ],
            ], 422);
        }

        $data = $request->validated();
        $contact = EmergencyContact::create([
            'user_id' => $userId,
            'label' => $data['label'],
            'phone' => $data['phone'],
            'category' => $data['category'] ?? 'charity',
            'note' => $data['note'] ?? null,
        ]);

        return response()->json([
            'contact' => [
                'id' => $contact->id,
                'label' => $contact->label,
                'phone' => $contact->phone,
                'category' => $contact->category,
                'note' => $contact->note,
                'created_at' => $contact->created_at?->toIso8601String(),
                'updated_at' => $contact->updated_at?->toIso8601String(),
            ],
        ], 201);
    }

    public function update(StoreEmergencyContactRequest $request, int $emergencyContact): JsonResponse
    {
        $contact = EmergencyContact::where('user_id', Auth::id())->find($emergencyContact);
        abort_if($contact === null, 404, 'Emergency contact not found.');

        $data = $request->validated();
        $contact->update([
            'label' => $data['label'],
            'phone' => $data['phone'],
            'category' => $data['category'] ?? $contact->category,
            'note' => $data['note'] ?? null,
        ]);

        return response()->json([
            'contact' => [
                'id' => $contact->id,
                'label' => $contact->label,
                'phone' => $contact->phone,
                'category' => $contact->category,
                'note' => $contact->note,
                'created_at' => $contact->created_at?->toIso8601String(),
                'updated_at' => $contact->updated_at?->toIso8601String(),
            ],
        ]);
    }

    public function destroy(int $emergencyContact): JsonResponse
    {
        $contact = EmergencyContact::where('user_id', Auth::id())->find($emergencyContact);
        abort_if($contact === null, 404, 'Emergency contact not found.');

        $contact->delete();

        return response()->json(['message' => 'Emergency contact removed.']);
    }

    /**
     * Anonymized broken-number report (no GPS, no user PII, no extra database table).
     */
    public function reportBrokenNumber(Request $request): JsonResponse
    {
        $data = $request->validate([
            'entry_id' => ['required', 'string', 'max:60', 'regex:/^[a-zA-Z0-9_\-]+$/'],
            'reason' => ['required', 'string', Rule::in(['no_answer', 'disconnected', 'wrong_number', 'other'])],
        ]);

        Log::warning('Emergency directory issue reported', [
            'entry_id' => $data['entry_id'],
            'reason' => $data['reason'],
            'reported_at' => now()->utc()->toIso8601String(),
        ]);

        return response()->json(['recorded' => true]);
    }
}
