<?php

namespace App\Providers;

use App\Domain\Blockchain\Contracts\VerifiesTransfers;
use App\Domain\Blockchain\ProviderHealth;
use App\Domain\Blockchain\ProviderRegistry;
use App\Domain\Blockchain\TransferVerifier;
use Illuminate\Support\ServiceProvider;

/** Module Paiements : vérification blockchain et fournisseurs. */
class PaymentsServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(ProviderHealth::class);
        $this->app->singleton(ProviderRegistry::class);
        $this->app->bind(VerifiesTransfers::class, TransferVerifier::class);
    }
}
