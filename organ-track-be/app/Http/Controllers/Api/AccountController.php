<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DeleteAccountRequest;
use App\Services\AccountService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AccountController extends Controller
{
    public function __construct(private AccountService $accounts)
    {
    }

    public function export(Request $request): JsonResponse
    {
        $today = now('UTC')->toDateString();
        $data = $this->accounts->exportForUser($request->user());

        return response()
            ->json($data, 200, [], JSON_UNESCAPED_UNICODE)
            ->header('Content-Disposition', "attachment; filename=\"organtrack-export-{$today}.json\"")
            ->header('Cache-Control', 'no-store');
    }

    public function destroy(DeleteAccountRequest $request): JsonResponse
    {
        $this->accounts->deleteAccount($request->user());

        return response()->json([
            'message' => 'Account permanently deleted.',
            'deleted' => true,
        ]);
    }
}
