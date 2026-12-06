<?php

namespace App\Jobs\Payments;

use App\Domain\Payment\TransferIngestor;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Throwable;

/** Fait progresser les demandes « détecté » / « en confirmation » vers leur statut final. */
final class AdvanceFinality implements ShouldQueue
{
    use Queueable;

    public function handle(TransferIngestor $ingestor): void
    {
        $ingestor->inFlight()->orderBy('detected_at')->chunkById(100, function ($requests) use ($ingestor) {
            foreach ($requests as $request) {
                try {
                    $ingestor->advance($request);
                } catch (Throwable $e) {
                    Log::error('Échec de progression de la finalité.', ['payment_request_id' => $request->id, 'error' => $e->getMessage()]);
                }
            }
        });
    }
}
