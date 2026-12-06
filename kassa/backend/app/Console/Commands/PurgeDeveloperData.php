<?php

namespace App\Console\Commands;

use App\Models\ApiRequestLog;
use App\Models\IdempotencyKey;
use Illuminate\Console\Command;

/** Purge des données techniques à durée de vie limitée : clés d'idempotence (24 h) et journaux d'appels API (90 jours). */
final class PurgeDeveloperData extends Command
{
    protected $signature = 'kassa:developer:purge';

    protected $description = 'Supprime les clés d\'idempotence et journaux d\'appels API expirés';

    public function handle(): int
    {
        $keys = IdempotencyKey::where('created_at', '<', now()->subHours((int) config('kassa_developer.idempotency.retention_hours')))
            ->where(fn ($q) => $q->whereNull('locked_until')->orWhere('locked_until', '<', now()))
            // Une clé rattachée à une demande de paiement reste tant que la demande la référence (FK nullOnDelete).
            ->delete();

        $logs = ApiRequestLog::where('created_at', '<', now()->subDays((int) config('kassa_developer.api_keys.log_retention_days')))->delete();

        $this->info("{$keys} clé(s) d'idempotence et {$logs} journal(aux) d'appels supprimés.");

        return self::SUCCESS;
    }
}
