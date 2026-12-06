<?php

namespace App\Support;

use App\Models\ApiKey;
use App\Models\Business;
use App\Models\User;
use Symfony\Component\HttpKernel\Exception\HttpException;

/**
 * Contexte de la requête : entreprise courante, mode (test/live) et acteur.
 * Renseigné par le middleware de session (dashboard) ou de clé API ; singleton par requête.
 */
final class CurrentBusiness
{
    public ?Business $business = null;

    public string $mode = 'test';

    public ?User $user = null;

    public ?ApiKey $apiKey = null;

    public function business(): Business
    {
        return $this->business ?? throw new HttpException(403, 'Aucune entreprise associée à ce compte.');
    }

    public function actorType(): string
    {
        return $this->apiKey ? 'api' : ($this->user ? 'user' : 'system');
    }

    public function actorId(): ?string
    {
        return $this->apiKey?->id ?? $this->user?->id;
    }
}
