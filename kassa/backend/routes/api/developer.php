<?php

use App\Http\Controllers\Developer\ApiKeyController;
use App\Http\Controllers\Developer\NotificationController;
use App\Http\Controllers\Developer\WebhookEndpointController;
use Illuminate\Support\Facades\Route;

// Espace commerçant (session) : clés API, webhooks, notifications.
Route::prefix('dashboard')->middleware(['auth:sanctum', 'kassa.business'])->name('developer.')->group(function () {
    Route::get('api-keys', [ApiKeyController::class, 'index'])->name('api-keys.index');
    Route::post('api-keys', [ApiKeyController::class, 'store'])->name('api-keys.store');
    Route::post('api-keys/{id}/roll', [ApiKeyController::class, 'roll'])->name('api-keys.roll');
    Route::delete('api-keys/{id}', [ApiKeyController::class, 'destroy'])->name('api-keys.destroy');
    Route::get('api-keys/{id}/logs', [ApiKeyController::class, 'logs'])->name('api-keys.logs');

    Route::get('webhook-endpoints', [WebhookEndpointController::class, 'index'])->name('webhooks.index');
    Route::post('webhook-endpoints', [WebhookEndpointController::class, 'store'])->name('webhooks.store');
    Route::get('webhook-endpoints/{id}', [WebhookEndpointController::class, 'show'])->name('webhooks.show');
    Route::delete('webhook-endpoints/{id}', [WebhookEndpointController::class, 'destroy'])->name('webhooks.destroy');
    Route::post('webhook-endpoints/{id}/rotate-secret', [WebhookEndpointController::class, 'rotateSecret'])->name('webhooks.rotate');
    Route::post('webhook-endpoints/{id}/enable', [WebhookEndpointController::class, 'enable'])->name('webhooks.enable');
    Route::post('webhook-endpoints/{id}/test', [WebhookEndpointController::class, 'test'])->name('webhooks.test');
    Route::get('webhook-endpoints/{id}/deliveries', [WebhookEndpointController::class, 'deliveries'])->name('webhooks.deliveries');
    Route::post('webhook-deliveries/{id}/retry', [WebhookEndpointController::class, 'retryDelivery'])->name('webhooks.retry');

    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('notifications/read-all', [NotificationController::class, 'readAll'])->name('notifications.read-all');
    Route::post('notifications/{id}/read', [NotificationController::class, 'read'])->name('notifications.read');
});

// API publique v1 (clé API) : points de terminaison des webhooks.
Route::prefix('v1')->name('v1.')->group(function () {
    Route::get('webhook-endpoints', [WebhookEndpointController::class, 'index'])->middleware('kassa.apikey:webhooks:read')->name('webhooks.index');
    Route::get('webhook-endpoints/{id}', [WebhookEndpointController::class, 'show'])->middleware('kassa.apikey:webhooks:read')->name('webhooks.show');
    Route::post('webhook-endpoints', [WebhookEndpointController::class, 'store'])->middleware('kassa.apikey:webhooks:write')->name('webhooks.store');
    Route::delete('webhook-endpoints/{id}', [WebhookEndpointController::class, 'destroy'])->middleware('kassa.apikey:webhooks:write')->name('webhooks.destroy');
});
