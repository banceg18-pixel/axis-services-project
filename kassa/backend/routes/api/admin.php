<?php

use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\MerchantController;
use App\Http\Controllers\Admin\OverviewController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\Admin\StaffController;
use Illuminate\Support\Facades\Route;

// Santé publique : statut global, sans détail.
Route::get('health', [OverviewController::class, 'publicHealth'])->middleware('throttle:60,1')->name('health');

// Console d'administration : staff + 2FA + permission (kassa.admin:<permission>).
Route::prefix('admin')->middleware('auth:sanctum')->name('admin.')->group(function () {
    Route::get('overview', [OverviewController::class, 'overview'])->middleware('kassa.admin:dashboard.view')->name('overview');
    Route::get('health', [OverviewController::class, 'health'])->middleware('kassa.admin:dashboard.view')->name('health');

    Route::get('merchants', [MerchantController::class, 'index'])->middleware('kassa.admin:merchants.view')->name('merchants.index');
    Route::get('merchants/{id}', [MerchantController::class, 'show'])->middleware('kassa.admin:merchants.view')->name('merchants.show');
    Route::post('merchants/{id}/suspend', [MerchantController::class, 'suspend'])->middleware('kassa.admin:merchants.manage')->name('merchants.suspend');
    Route::post('merchants/{id}/reactivate', [MerchantController::class, 'reactivate'])->middleware('kassa.admin:merchants.manage')->name('merchants.reactivate');

    Route::get('audit-logs', [AuditLogController::class, 'index'])->middleware('kassa.admin:audit.view')->name('audit');

    Route::get('staff', [StaffController::class, 'index'])->middleware('kassa.admin:staff.manage')->name('staff.index');
    Route::post('staff', [StaffController::class, 'store'])->middleware('kassa.admin:staff.manage')->name('staff.store');
    Route::patch('staff/{id}', [StaffController::class, 'update'])->middleware('kassa.admin:staff.manage')->name('staff.update');

    Route::put('settings/wallet-verification-address', [SettingsController::class, 'updateWalletVerificationAddress'])
        ->middleware('kassa.admin:settings.manage')->name('settings.wallet-verification-address');
});
