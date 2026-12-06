<?php

namespace App\Console\Commands;

use App\Jobs\Webhooks\DeliverWebhook;
use App\Models\WebhookDelivery;
use Illuminate\Console\Command;

/** Relance les livraisons de webhooks dont la prochaine tentative est échue (planifiée chaque minute). */
final class DispatchDueWebhooks extends Command
{
    protected $signature = 'kassa:webhooks:dispatch-due {--limit=500}';

    protected $description = 'Relance les livraisons de webhooks en attente';

    public function handle(): int
    {
        $ids = WebhookDelivery::whereNull('delivered_at')
            ->whereNull('failed_at')
            ->whereNotNull('next_attempt_at')
            ->where('next_attempt_at', '<=', now())
            ->orderBy('next_attempt_at')
            ->limit((int) $this->option('limit'))
            ->pluck('id');

        foreach ($ids as $id) {
            DeliverWebhook::dispatch($id);
        }

        $this->info($ids->count().' livraison(s) relancée(s).');

        return self::SUCCESS;
    }
}
