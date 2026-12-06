<?php

namespace App\Jobs\Billing;

use App\Domain\Billing\SettlementService;
use App\Models\Settlement;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/** Une tentative de vérification on-chain d'un règlement ; les suivantes sont planifiées (routes/schedule/billing.php). */
final class VerifySettlement implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public function __construct(public readonly string $settlementId) {}

    public function uniqueId(): string
    {
        return $this->settlementId;
    }

    public function handle(SettlementService $settlements): void
    {
        if ($settlement = Settlement::find($this->settlementId)) {
            $settlements->verify($settlement);
        }
    }
}
