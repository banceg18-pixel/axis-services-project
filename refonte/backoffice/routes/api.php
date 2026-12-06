<?php

use App\Http\Controllers\Api\SiteRequestController;
use Illuminate\Support\Facades\Route;

// Site public (Next.js) → back office. Protégé par la clé SITE_API_KEY.
Route::post('/site/requests', [SiteRequestController::class, 'store'])->middleware('throttle:30,1');
