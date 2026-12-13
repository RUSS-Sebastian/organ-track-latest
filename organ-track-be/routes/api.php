<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Auth\EmailVerificationController;
use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Api\MeController;
use App\Http\Controllers\Api\OrganController;
use App\Http\Controllers\Api\TrackController;
use App\Http\Controllers\Api\AnswerController;
use App\Http\Controllers\Api\BuildUpController;
use App\Http\Controllers\Api\CheckInController;
use App\Http\Controllers\Api\ClinicSummaryController;
use App\Http\Controllers\Api\EmergencyHelpController;
use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\AiTranslationController;
use App\Http\Controllers\Api\HealthProfileController;
use App\Http\Controllers\Api\OpenSignController;
use App\Http\Controllers\Api\SmallStepController;
use App\Http\Controllers\Api\SymptomCheckController;
use App\Http\Controllers\Api\CaregiverShareController;
use App\Support\HealthProfileSchema;

// Rate-limited per IP address to slow down password guessing and spam sign-ups.
Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1,register');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:10,1,login');
Route::post('/email/verification-notification', [EmailVerificationController::class, 'resend'])->middleware('throttle:verification-resend');
Route::post('/forgot-password', [PasswordResetController::class, 'sendLink'])->middleware('throttle:password-email');
Route::post('/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:password-reset');

Route::post('/auth/google/exchange', [GoogleAuthController::class, 'exchange'])->middleware('throttle:10,1,google-exchange');
Route::post('/auth/google/complete', [GoogleAuthController::class, 'complete'])->middleware('throttle:10,1,google-complete');
Route::get('/caregiver/view/{token}', [CaregiverShareController::class, 'showPublic'])->middleware('throttle:30,1,caregiver-view');
Route::post('/emergency-directory/report', [EmergencyHelpController::class, 'reportBrokenNumber'])->middleware('throttle:10,1,emergency-report');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
});

Route::middleware(['auth:sanctum', 'verified'])->group(function () {

    Route::get('/me', [MeController::class, 'me']);
    Route::put('/user/language', [MeController::class, 'updateLanguage']);
    Route::put('/user/preferences', [MeController::class, 'updatePreferences']);
    Route::get('/account/export', [AccountController::class, 'export'])->middleware('throttle:5,1,account-export');
    Route::delete('/account', [AccountController::class, 'destroy'])->middleware('throttle:5,1,account-delete');

    Route::get('/profile', [AuthController::class, 'profile']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::put('/profile/password', [AuthController::class, 'updatePassword'])->middleware('throttle:change-password');
    Route::post('/profile/image', [AuthController::class, 'updateImage']);

    Route::get('/organs', [OrganController::class, 'index']);
    Route::get('/organs/build-up', [BuildUpController::class, 'index']);
    Route::get('/organs/{organId}/build-up', [BuildUpController::class, 'show'])->whereNumber('organId');
    Route::get('/organs/{id}', [OrganController::class, 'showOrganQuestions']);
    Route::get('/daily-questions', [OrganController::class, 'showDailyQuestions']);
    Route::get('/check-in/today', [CheckInController::class, 'today']);
    Route::post('/check-in/warnings', [CheckInController::class, 'warnings']);
    Route::get('/clinic-summary', [ClinicSummaryController::class, 'show']);
    Route::get('/small-step/today', [SmallStepController::class, 'today']);
    Route::put('/small-step', [SmallStepController::class, 'update']);
    Route::post('/small-step/check', [SmallStepController::class, 'check']);
    Route::post('/open-signs/{id}/snooze', [OpenSignController::class, 'snooze'])->whereNumber('id');
    Route::get('/caregiver/shares', [CaregiverShareController::class, 'index']);
    Route::post('/caregiver/shares', [CaregiverShareController::class, 'store']);
    Route::delete('/caregiver/shares/{id}', [CaregiverShareController::class, 'destroy'])->whereNumber('id');

    Route::get('/emergency-contacts', [EmergencyHelpController::class, 'index']);
    Route::post('/emergency-contacts', [EmergencyHelpController::class, 'store']);
    Route::put('/emergency-contacts/{emergencyContact}', [EmergencyHelpController::class, 'update'])->whereNumber('emergencyContact');
    Route::delete('/emergency-contacts/{emergencyContact}', [EmergencyHelpController::class, 'destroy'])->whereNumber('emergencyContact');

    Route::get('/tracks', [TrackController::class, 'index']);
    Route::put('/tracks/{id}', [TrackController::class, 'update']);
    Route::delete('/tracks/{id}', [TrackController::class, 'destroy']);

    Route::prefix('symptom-checks')->group(function () {
        Route::get('/catalog', [SymptomCheckController::class, 'catalog']);
        Route::get('/', [SymptomCheckController::class, 'index']);
        Route::post('/', [SymptomCheckController::class, 'store']);
        Route::get('/{symptomCheck}', [SymptomCheckController::class, 'show'])->whereNumber('symptomCheck');
        Route::post('/{symptomCheck}/guidance', [SymptomCheckController::class, 'guidance'])->whereNumber('symptomCheck')->middleware('throttle:20,1');
        Route::post('/{symptomCheck}/translate', [SymptomCheckController::class, 'translate'])->whereNumber('symptomCheck')->middleware('throttle:20,1');
        Route::post('/{symptomCheck}/saw-doctor', [SymptomCheckController::class, 'sawDoctor'])->whereNumber('symptomCheck');
        Route::put('/{symptomCheck}', [SymptomCheckController::class, 'update'])->whereNumber('symptomCheck');
        Route::delete('/{symptomCheck}', [SymptomCheckController::class, 'destroy'])->whereNumber('symptomCheck');
    });

    Route::post('/submit-and-generate-report', [AnswerController::class, 'submitAndGenerateReport']);
    Route::get('/daily-check', [AnswerController::class, 'check']);
    Route::get('/ai-report/{report}', [AnswerController::class, 'getReportById']);
    Route::post('/submit-daily', [AnswerController::class, 'submitDaily']);
    Route::put('/submit-daily', [AnswerController::class, 'updateDaily']);
    Route::get('/report-status/{id}', [AnswerController::class, 'reportStatus']);
    Route::post('/retry-report/{id}', [AnswerController::class, 'retryReport']);
    // Burmese copy of an AI report's text, made on first request (each call may use the AI).
    Route::post('/ai-report/{report}/translate', [AiTranslationController::class, 'symptomReport'])->middleware('throttle:20,1');

    // The caller's own optional health profile (no id in any route). Own throttle bucket
    // because the form autosaves about once a second.
    Route::middleware('throttle:60,1,health-profile')->prefix('health-profile')->group(function () {
        Route::get('/', [HealthProfileController::class, 'show']);
        Route::put('/sections/{section}', [HealthProfileController::class, 'saveSection'])
            ->whereIn('section', HealthProfileSchema::SECTIONS);
        Route::put('/consent', [HealthProfileController::class, 'setConsent']);
        Route::delete('/', [HealthProfileController::class, 'clear']);
        Route::post('/reminder/dismiss', [HealthProfileController::class, 'dismissReminder']);
    });

});



Route::get('/test', function() {
    return response()->json(['message' => 'API is working!']);
});
