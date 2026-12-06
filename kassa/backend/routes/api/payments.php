<?php

use App\Http\Controllers\Payments\AdminPaymentController;
use App\Http\Controllers\Payments\PaymentRequestController;
use App\Http\Controllers\Payments\TransferController;
use Illuminate\Support\Facades\Route;

/*
| Module Paiements.
| - /api/dashboard/* : espace commerçant (session Sanctum ; mode via l'en-tête X-Kassa-Mode)
| - /api/v1/*        : API intégrateurs (clé API ; scopes « payment_requests:read|write », « transactions:read »)
| - /api/admin/*     : console d'administration (permissions payments.view / payments.reconcile)
*/

Route::prefix('dashboard')->middleware(['auth:sanctum', 'kassa.business'])->group(function () {
    Route::get('payment-requests/export', [PaymentRequestController::class, 'export']);
    Route::get('payment-requests', [PaymentRequestController::class, 'index']);
    Route::post('payment-requests', [PaymentRequestController::class, 'store'])->middleware('throttle:60,1');
    Route::get('payment-requests/{paymentRequest}', [PaymentRequestController::class, 'show'])->whereUlid('paymentRequest');
    Route::post('payment-requests/{paymentRequest}/cancel', [PaymentRequestController::class, 'cancel'])->whereUlid('paymentRequest');
    Route::post('payment-requests/{paymentRequest}/accept-underpaid', [PaymentRequestController::class, 'acceptUnderpaid'])->whereUlid('paymentRequest');
    Route::post('payment-requests/{paymentRequest}/simulate', [PaymentRequestController::class, 'simulate'])->whereUlid('paymentRequest')->middleware('throttle:30,1');
    Route::get('transfers', [TransferController::class, 'index']);
    Route::get('transfers/unattributed', [TransferController::class, 'unattributed']);
});

Route::prefix('v1')->group(function () {
    Route::post('payment-requests', [PaymentRequestController::class, 'store'])
        ->middleware(['kassa.apikey:payment_requests:write', 'kassa.idempotent']);
    Route::get('payment-requests', [PaymentRequestController::class, 'index'])
        ->middleware('kassa.apikey:payment_requests:read');
    Route::get('payment-requests/{paymentRequest}', [PaymentRequestController::class, 'show'])
        ->whereUlid('paymentRequest')->middleware('kassa.apikey:payment_requests:read');
    Route::post('payment-requests/{paymentRequest}/cancel', [PaymentRequestController::class, 'cancel'])
        ->whereUlid('paymentRequest')->middleware('kassa.apikey:payment_requests:write');
    Route::get('transactions', [TransferController::class, 'index'])
        ->middleware('kassa.apikey:transactions:read');
});

Route::prefix('admin')->middleware('auth:sanctum')->group(function () {
    Route::middleware('kassa.admin:payments.view')->group(function () {
        Route::get('payments', [AdminPaymentController::class, 'index']);
        Route::get('payments/{paymentRequest}', [AdminPaymentController::class, 'show'])->whereUlid('paymentRequest');
        Route::get('reconciliation-cases', [AdminPaymentController::class, 'cases']);
    });
    Route::middleware('kassa.admin:payments.reconcile')->group(function () {
        Route::post('reconciliation-cases/{case}/resolve', [AdminPaymentController::class, 'resolveCase'])->whereUlid('case');
        Route::post('payment-requests/{paymentRequest}/correct-status', [AdminPaymentController::class, 'correctStatus'])->whereUlid('paymentRequest');
    });
});
