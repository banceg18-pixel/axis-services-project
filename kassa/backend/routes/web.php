<?php

use App\Http\Controllers\Account\GoogleAuthController;
use Illuminate\Support\Facades\Route;

// Le backend est une API : l'interface est servie par le frontend (FRONTEND_URL).
Route::get('/', fn () => response()->json([
    'name' => 'Kassa API',
    'api' => '/api/v1',
    'health' => '/up',
]));

// Connexion Google : redirections plein écran, sur la pile « web » (session) pour conserver l'état OAuth.
Route::prefix('auth/google')->middleware('throttle:20,1')->group(function () {
    Route::get('redirect', [GoogleAuthController::class, 'redirect'])->name('kassa.google.redirect');
    Route::get('callback', [GoogleAuthController::class, 'callback'])->name('kassa.google.callback');
});
