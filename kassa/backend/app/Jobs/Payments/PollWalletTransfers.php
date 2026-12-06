<?php

namespace App\Jobs\Payments;

use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Payment\TransferIngestor;
use App\Domain\Wallet\TronAddress;
use App\Enums\PaymentStatus;
use App\Models\PaymentRequest;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

/**
 * Polling des adresses ayant des demandes actives, en vérification ou en délai de grâce.
 * Avec $lookbackHours, rescanne toutes les adresses ayant eu des demandes sur la période (réconciliation).
 */
final class PollWalletTransfers implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly ?int $lookbackHours = null) {}

    public function handle(TransferIngestor $ingestor): void
    {
        $source = $this->lookbackHours ? 'reconciliation' : 'poll';
        $query = PaymentRequest::query()
            ->join('wallet_addresses', 'wallet_addresses.id', '=', 'payment_requests.wallet_address_id')
            ->selectRaw('wallet_addresses.address, payment_requests.mode, min(payment_requests.created_at) as since')
            ->groupBy('wallet_addresses.address', 'payment_requests.mode');

        if ($this->lookbackHours) {
            $query->where('payment_requests.created_at', '>=', now()->subHours($this->lookbackHours));
        } else {
            $query->where(fn ($q) => $q
                ->whereIn('payment_requests.status', [PaymentStatus::Pending, PaymentStatus::Detected, PaymentStatus::Confirming, PaymentStatus::Underpaid])
                ->orWhere(fn ($q) => $q->where('payment_requests.status', PaymentStatus::Expired)->where('payment_requests.grace_until', '>', now())));
        }

        $unavailableModes = [];
        foreach ($query->toBase()->get() as $row) {
            if (isset($unavailableModes[$row->mode])) {
                continue;
            }
            $since = $this->lookbackHours
                ? CarbonImmutable::now()->subHours($this->lookbackHours)
                : CarbonImmutable::parse($row->since)->subMinutes((int) config('kassa_payments.poll_overlap_minutes'));

            try {
                $ingestor->pollAddress(TronAddress::fromBase58($row->address), $row->mode, $since, $source);
            } catch (ProviderUnavailable $e) {
                $unavailableModes[$row->mode] = true;
                Log::warning('Surveillance blockchain indisponible.', ['mode' => $row->mode, 'error' => $e->getMessage()]);
            }
        }
    }
}
