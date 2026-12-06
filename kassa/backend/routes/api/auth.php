<?php

use App\Http\Controllers\Account\EmailVerificationController;
use App\Http\Controllers\Account\GoogleAuthController;
use App\Http\Controllers\Account\MeController;
use Illuminate\Support\Facades\Route;

/*
| Compte utilisateur (préfixe /api/auth). Connexion, inscription, mot de passe et 2FA sont
| fournis par Fortify (config/fortify.php) sous le même préfixe.
*/

Route::get('auth/providers', [GoogleAuthController::class, 'providers']);

Route::prefix('auth')->middleware('auth:sanctum')->group(function () {
    Route::get('me', [MeController::class, 'show']);
    Route::post('logout-other-devices', [MeController::class, 'logoutOtherDevices'])->middleware('throttle:5,1');
    Route::get('notification-preferences', [MeController::class, 'notificationPreferences']);
    Route::put('notification-preferences', [MeController::class, 'updateNotificationPreferences']);

    Route::get('email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])
        ->middleware(['signed:relative', 'throttle:6,1'])->name('kassa.verification.verify');
    Route::post('email/verification-notification', [EmailVerificationController::class, 'resend'])
        ->middleware('throttle:6,1');
});
