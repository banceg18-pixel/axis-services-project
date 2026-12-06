<?php

namespace App\Providers;

use App\Support\CurrentBusiness;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Contexte de requête (entreprise, mode, acteur) : une instance par requête / job.
        $this->app->scoped(CurrentBusiness::class);
    }

    public function boot(): void
    {
        // Détecte en développement les accès paresseux (N+1) et les attributs inexistants.
        Model::shouldBeStrict(! $this->app->isProduction());
    }
}
