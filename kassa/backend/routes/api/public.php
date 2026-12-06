<?php

use App\Http\Controllers\Payments\ProviderWebhookController;
use App\Http\Controllers\Payments\PublicPaymentController;
use Illuminate\Support\Facades\Route;

// Routes sans session : page de paiement hébergée et notifications du fournisseur blockchain.
Route::get('public/pay/{reference}', [PublicPaymentController::class, 'show'])->middleware('throttle:60,1');
Route::post('provider-webhooks/tron', ProviderWebhookController::class)->middleware('throttle:600,1');
