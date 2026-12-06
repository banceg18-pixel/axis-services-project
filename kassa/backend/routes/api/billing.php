<?php

use App\Http\Controllers\Billing\AdminBillingController;
use App\Http\Controllers\Billing\AdminFeeController;
use App\Http\Controllers\Billing\AdminSettlementController;
use App\Http\Controllers\Billing\FeeController;
use App\Http\Controllers\Billing\InvoiceController;
use App\Http\Controllers\Billing\SettlementController;
use Illuminate\Support\Facades\Route;

// Commissions, factures et règlements (docs/BLOCKCHAIN_DESIGN.md §8).

// Espace commerçant (session).
Route::prefix('dashboard')->middleware(['auth:sanctum', 'kassa.business'])->name('billing.dashboard.')->group(function () {
    Route::get('fees/summary', [FeeController::class, 'summary'])->name('fees.summary');
    Route::get('fees/entries', [FeeController::class, 'entries'])->name('fees.entries');
    Route::get('invoices', [InvoiceController::class, 'index'])->name('invoices.index');
    Route::get('invoices/{invoice}', [InvoiceController::class, 'show'])->name('invoices.show');
    Route::get('invoices/{invoice}/export', [InvoiceController::class, 'export'])->name('invoices.export');
    Route::get('settlements/instructions', [SettlementController::class, 'instructions'])->name('settlements.instructions');
    Route::get('settlements', [SettlementController::class, 'index'])->name('settlements.index');
    Route::post('settlements', [SettlementController::class, 'store'])->middleware('throttle:10,1')->name('settlements.store');
});

// API d'intégration (clé API, lecture seule).
Route::prefix('v1')->middleware('kassa.apikey:invoices:read')->name('billing.v1.')->group(function () {
    Route::get('fees', [FeeController::class, 'entries'])->name('fees');
    Route::get('invoices', [InvoiceController::class, 'index'])->name('invoices.index');
    Route::get('invoices/{invoice}', [InvoiceController::class, 'show'])->name('invoices.show');
});

// Console d'administration : finance.
Route::prefix('admin')->middleware('auth:sanctum')->name('billing.admin.')->group(function () {
    Route::middleware('kassa.admin:finance.view')->group(function () {
        Route::get('finance/summary', [AdminBillingController::class, 'summary'])->name('finance.summary');
        Route::get('finance/export', [AdminBillingController::class, 'export'])->name('finance.export');
        Route::get('invoices', [AdminBillingController::class, 'invoices'])->name('invoices.index');
        Route::get('settlements', [AdminSettlementController::class, 'index'])->name('settlements.index');
        Route::get('fee-rules', [AdminFeeController::class, 'rules'])->name('fee-rules.index');
        Route::get('billing-policy', [AdminFeeController::class, 'policy'])->name('billing-policy.show');
    });

    Route::middleware('kassa.admin:finance.manage')->group(function () {
        Route::post('invoices/generate', [AdminBillingController::class, 'generate'])->name('invoices.generate');
        Route::post('invoices/{invoice}/cancel', [AdminBillingController::class, 'cancel'])->name('invoices.cancel');
        Route::post('invoices/{invoice}/dispute', [AdminBillingController::class, 'dispute'])->name('invoices.dispute');
        Route::post('settlements/{settlement}/approve', [AdminSettlementController::class, 'approve'])->name('settlements.approve');
        Route::post('settlements/{settlement}/reject', [AdminSettlementController::class, 'reject'])->name('settlements.reject');
        Route::post('fee-entries/{entry}/reverse', [AdminFeeController::class, 'reverse'])->name('fee-entries.reverse');
        Route::post('businesses/{business}/fee-adjustments', [AdminFeeController::class, 'adjust'])->name('fee-adjustments.store');
    });

    Route::middleware('kassa.admin:fees.manage')->group(function () {
        Route::post('fee-rules', [AdminFeeController::class, 'storeRule'])->name('fee-rules.store');
        Route::put('billing-policy', [AdminFeeController::class, 'updatePolicy'])->name('billing-policy.update');
    });

    Route::put('settings/fee-collection-address', [AdminFeeController::class, 'collectionAddress'])
        ->middleware('kassa.admin:settings.manage')->name('settings.fee-collection-address');
});
