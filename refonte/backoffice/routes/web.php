<?php

use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\CompanyController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PilotageController;
use App\Http\Controllers\PublicQuoteController;
use App\Http\Controllers\QuoteController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\SystemController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\YithSyncController;
use Illuminate\Support\Facades\Route;

// ---- Espace client public (sans authentification) ----
Route::get('/quote/{token}', [PublicQuoteController::class, 'show'])->name('public.quote');
Route::post('/quote/{token}/accept', [PublicQuoteController::class, 'accept'])->name('public.quote.accept');
Route::post('/quote/{token}/reject', [PublicQuoteController::class, 'reject'])->name('public.quote.reject');

// ---- Authentification ----
Route::get('/login', [LoginController::class, 'show'])->name('login')->middleware('guest');
Route::post('/login', [LoginController::class, 'login'])->middleware(['guest', 'throttle:5,1']);
Route::post('/logout', [LoginController::class, 'logout'])->name('logout');

// ---- Back office (authentifié) ----
Route::middleware('auth')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/pilotage', [PilotageController::class, 'index'])->name('pilotage');
    Route::view('/documentation', 'documentation.index')->name('documentation');

    // Devis
    Route::get('/quotes', [QuoteController::class, 'index'])->name('quotes.index');
    Route::get('/quotes/create', [QuoteController::class, 'create'])->name('quotes.create');
    Route::post('/quotes', [QuoteController::class, 'store'])->name('quotes.store');
    Route::get('/quotes/{quote}', [QuoteController::class, 'show'])->name('quotes.show');
    Route::delete('/quotes/{quote}', [QuoteController::class, 'destroy'])->name('quotes.destroy');
    Route::get('/quotes/{quote}/pdf', [QuoteController::class, 'pdf'])->name('quotes.pdf');
    Route::get('/quotes/{quote}/pdf/preview', [QuoteController::class, 'pdfPreview'])->name('quotes.pdf.preview');
    Route::post('/quotes/{quote}/send', [QuoteController::class, 'send'])->name('quotes.send');
    Route::patch('/quotes/{quote}/language', [QuoteController::class, 'updateLanguage'])->name('quotes.language');
    Route::post('/quotes/{quote}/send-payment', [QuoteController::class, 'sendPayment'])->name('quotes.send-payment');
    Route::post('/quotes/{quote}/confirm-payment', [QuoteController::class, 'confirmPayment'])->name('quotes.confirm-payment');

    // Clients
    Route::get('/clients', [ClientController::class, 'index'])->name('clients.index');
    Route::get('/clients/create', [ClientController::class, 'create'])->name('clients.create');
    Route::post('/clients', [ClientController::class, 'store'])->name('clients.store');
    Route::get('/clients/{client}', [ClientController::class, 'show'])->name('clients.show');
    Route::get('/clients/{client}/edit', [ClientController::class, 'edit'])->name('clients.edit');
    Route::put('/clients/{client}', [ClientController::class, 'update'])->name('clients.update');
    Route::delete('/clients/{client}', [ClientController::class, 'destroy'])->name('clients.destroy');
    Route::patch('/clients/{client}/type', [ClientController::class, 'updateType'])->name('clients.type');

    // Paramètres (config société active)
    Route::get('/settings', [SettingController::class, 'index'])->name('settings.index');
    Route::post('/settings', [SettingController::class, 'update'])->name('settings.update');
    Route::post('/settings/profiles', [SettingController::class, 'storeProfile'])->name('settings.profiles.store');
    Route::post('/settings/profiles/{company}/activate', [SettingController::class, 'activateProfile'])->name('settings.profiles.activate');
    Route::delete('/settings/profiles/{company}', [SettingController::class, 'destroyProfile'])->name('settings.profiles.destroy');

    // Sociétés (multi-société)
    Route::get('/companies', [CompanyController::class, 'index'])->name('companies.index');
    Route::get('/companies/create', [CompanyController::class, 'create'])->name('companies.create');
    Route::post('/companies', [CompanyController::class, 'store'])->name('companies.store');
    Route::get('/companies/{company}/edit', [CompanyController::class, 'edit'])->name('companies.edit');
    Route::put('/companies/{company}', [CompanyController::class, 'update'])->name('companies.update');
    Route::delete('/companies/{company}', [CompanyController::class, 'destroy'])->name('companies.destroy');
    Route::post('/companies/{company}/activate', [CompanyController::class, 'activate'])->name('companies.activate');
    Route::delete('/companies/{company}/reset-data', [CompanyController::class, 'resetData'])->name('companies.reset-data');
    Route::post('/companies/{company}/test-smtp', [CompanyController::class, 'testSmtp'])->name('companies.test-smtp');
    Route::post('/companies/{company}/test-woocommerce', [CompanyController::class, 'testWoocommerce'])->name('companies.test-woocommerce');

    // Utilisateurs
    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::get('/users/create', [UserController::class, 'create'])->name('users.create');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::get('/users/{user}/edit', [UserController::class, 'edit'])->name('users.edit');
    Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');

    // Système (config .env + outils)
    Route::get('/system/config', [SystemController::class, 'config'])->name('system.config');
    Route::post('/system/config', [SystemController::class, 'updateConfig'])->name('system.config.update');
    Route::post('/system/test-mail', [SystemController::class, 'testMail'])->name('system.test-mail');
    Route::post('/system/test-pdf', [SystemController::class, 'testPdf'])->name('system.test-pdf');
    Route::post('/system/test-woocommerce', [SystemController::class, 'testWoocommerce'])->name('system.test-woocommerce');
    Route::post('/system/clear-cache', [SystemController::class, 'clearCache'])->name('system.clear-cache');
    Route::post('/system/clear-images', [SystemController::class, 'clearImages'])->name('system.clear-images');
    Route::post('/system/reset-active-company', [SystemController::class, 'resetActiveCompany'])->name('system.reset-active-company');
    Route::post('/system/reset-all-data', [SystemController::class, 'resetAllData'])->name('system.reset-all-data');
    Route::post('/system/update-database', [SystemController::class, 'updateDatabase'])->name('system.update-database');
    Route::post('/system/test-database', [SystemController::class, 'testDatabase'])->name('system.test-database');
    Route::post('/system/change-password', [SystemController::class, 'changePassword'])->name('system.change-password');

    // Synchronisation WooCommerce (YITH)
    Route::post('/yith/sync', [YithSyncController::class, 'sync'])->name('yith.sync');
    Route::get('/yith/sync/status', [YithSyncController::class, 'status'])->name('yith.sync.status');

    // API internes (recherche / import produits WooCommerce)
    Route::get('/api/products/search', [ProductController::class, 'search'])->name('api.products.search');
    Route::post('/api/products/import', [ProductController::class, 'import'])->name('api.products.import');
    Route::get('/api/clients/{client}/woo-products', [ProductController::class, 'clientProducts'])->name('api.clients.woo-products');
});
