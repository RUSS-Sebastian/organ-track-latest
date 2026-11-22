<?php

use App\Http\Controllers\Auth\GoogleAuthController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('auth/google')->group(function () {
    Route::get('/redirect', [GoogleAuthController::class, 'redirect'])->middleware('throttle:10,1,google-redirect');
    Route::get('/callback', [GoogleAuthController::class, 'callback'])->middleware('throttle:10,1,google-callback');
});
