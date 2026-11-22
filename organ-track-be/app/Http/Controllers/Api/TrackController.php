<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\AiReport;
use App\Services\SymptomHistoryService;
use Illuminate\Support\Facades\Auth;

class TrackController extends Controller
{
    /**
     * The user's symptom reports, newest first (see SymptomHistoryService).
     */
    public function index(Request $request, SymptomHistoryService $history)
    {
        $perPage = (int) $request->query('perPage', SymptomHistoryService::DEFAULT_PER_PAGE);

        return response()->json($history->page(Auth::id(), $perPage));
    }

    /**
     * Rename a track (report_name)
     */
    public function update(Request $request, $id)
    {
        $userId = Auth::id();

        $track = AiReport::where('id', $id)->where('user_id', $userId)->first();

        if (!$track) {
            return response()->json(['message' => 'Track not found'], 404);
        }

        $request->validate([
            'report_name' => 'required|string|max:255',
        ]);

        $track->report_name = $request->report_name;
        $track->save();

        return response()->json(['message' => 'Track renamed successfully']);
    }

    /**
     * Delete a track
     */
    public function destroy($id)
    {
        $userId = Auth::id();

        $track = AiReport::where('id', $id)->where('user_id', $userId)->first();

        if (!$track) {
            return response()->json(['message' => 'Track not found'], 404);
        }

        $track->delete();

        return response()->json(['message' => 'Track deleted successfully']);
    }
}