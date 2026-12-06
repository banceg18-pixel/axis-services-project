<?php

namespace App\Jobs\Billing;

use App\Models\Settlement;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/** Relance la vérification des règlements soumis ou en cours (transaction pas encore solidifiée, fournisseur indisponible…). */
final class RetryPendingSettlements implements ShouldQueue
{
    use Queueable;

    public function handle(): void
    {
        Settlement::query()
            ->whereIn('status', ['submitted', 'verifying'])
            ->where('updated_at', '<=', now()->subSeconds((int) config('kassa_billing.settlements.retry_after_seconds')))
            ->pluck('id')
            ->each(fn (string $id) => VerifySettlement::dispatch($id));
    }
}
