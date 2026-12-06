<?php

use App\Http\Controllers\Account\BusinessController;
use App\Http\Controllers\Account\WalletController;
use Illuminate\Support\Facades\Route;

/* Espace commerçant : entreprise et portefeuilles (préfixe /api/dashboard). */

Route::prefix('dashboard')->middleware(['auth:sanctum', 'kassa.business'])->group(function () {
    Route::get('business', [BusinessController::class, 'show']);
    Route::put('business', [BusinessController::class, 'update']);
    Route::get('business/onboarding', [BusinessController::class, 'onboarding']);
    Route::post('business/onboarding/complete', [BusinessController::class, 'completeOnboarding']);

    Route::get('wallets', [WalletController::class, 'index']);
    Route::post('wallets', [WalletController::class, 'store']);
    Route::get('wallets/{wallet}', [WalletController::class, 'show']);
    Route::patch('wallets/{wallet}', [WalletController::class, 'update']);
    Route::delete('wallets/{wallet}', [WalletController::class, 'destroy']);
    Route::get('wallets/{wallet}/history', [WalletController::class, 'history']);
    Route::post('wallets/{wallet}/primary', [WalletController::class, 'makePrimary'])->middleware('throttle:10,1');

    Route::middleware('throttle:10,1')->group(function () {
        Route::post('wallets/{wallet}/verification/signature/challenge', [WalletController::class, 'signatureChallenge']);
        Route::post('wallets/{wallet}/verification/signature', [WalletController::class, 'verifySignature']);
        Route::post('wallets/{wallet}/verification/transfer/challenge', [WalletController::class, 'transferChallenge']);
        Route::post('wallets/{wallet}/verification/transfer', [WalletController::class, 'verifyTransfer']);
    });
});
