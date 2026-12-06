<?php

namespace App\Domain\Billing;

use App\Domain\Audit\AuditLogger;
use App\Domain\Blockchain\Contracts\VerifiesTransfers;
use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Platform\PlatformSettings;
use App\Domain\Wallet\TronAddress;
use App\Jobs\Billing\VerifySettlement;
use App\Models\Business;
use App\Models\Settlement;
use App\Models\User;
use App\Models\WalletAddress;
use App\Notifications\Billing\SettlementStatusNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use InvalidArgumentException;

/**
 * Règlements des commissions par le commerçant (docs/BLOCKCHAIN_DESIGN.md §8.4).
 * Un règlement n'est confirmé qu'après vérification on-chain, ou par un administrateur
 * finance (motif obligatoire) quand le transfert vérifié provient d'une adresse non vérifiée.
 */
final class SettlementService
{
    public function __construct(
        private readonly PlatformSettings $settings,
        private readonly VerifiesTransfers $verifier,
        private readonly CreditAllocator $credits,
        private readonly AuditLogger $audit,
    ) {}

    public function collectionAddress(): ?TronAddress
    {
        return $this->settings->address(PlatformSettings::FEE_COLLECTION_ADDRESS);
    }

    public function submit(Business $business, string $txHash, string $mode, User $by): Settlement
    {
        if (! $this->collectionAddress()) {
            throw new SettlementInstructionsMissing;
        }

        $settlement = Settlement::create([
            'business_id' => $business->id,
            'submitted_tx_hash' => $txHash,
            'mode' => $mode,
            'status' => 'submitted',
            'submitted_by' => $by->id,
        ]);
        $this->audit->record('settlement.submitted', $settlement, null, null, ['tx_hash' => $txHash, 'mode' => $mode], $business->id);

        VerifySettlement::dispatch($settlement->id)->afterCommit();

        return $settlement;
    }

    /** Une tentative de vérification. Retourne le statut résultant. */
    public function verify(Settlement $settlement): string
    {
        if (! in_array($settlement->status, ['submitted', 'verifying'], true)) {
            return $settlement->status;
        }

        $to = $this->collectionAddress();
        if (! $to) {
            return $settlement->status; // instructions retirées entre-temps : on attend, sans conclure
        }

        try {
            $transfer = $this->verifier->verifyUsdtTransfer($settlement->submitted_tx_hash, $to, $settlement->mode);
        } catch (ProviderUnavailable) {
            $settlement->update(['status' => 'verifying']);

            return 'verifying'; // jamais confirmé sans vérification : nouvel essai par le planificateur
        }

        if (! $transfer) {
            $attempts = $settlement->verification_attempts + 1;
            $max = (int) config('kassa_billing.settlements.max_verification_attempts');
            $rejected = $attempts >= $max;
            $settlement->update([
                'verification_attempts' => $attempts,
                'status' => $rejected ? 'rejected' : 'verifying',
                'rejection_reason' => $rejected ? 'Aucun transfert USDT valide vers l\'adresse de Kassa n\'a été trouvé pour cette transaction.' : null,
            ]);
            if ($rejected) {
                $this->audit->record('settlement.rejected', $settlement, $settlement->rejection_reason, null, null, $settlement->business_id, 'system');
                $this->notify($settlement);
            }

            return $settlement->status;
        }

        if ($transfer->finality !== 'solidified') {
            $settlement->update(['status' => 'verifying', 'amount' => $transfer->amount]);

            return 'verifying';
        }

        return DB::transaction(function () use ($settlement, $transfer) {
            $settlement = Settlement::query()->whereKey($settlement->id)->lockForUpdate()->first();

            if (Settlement::query()->where('blockchain_transfer_id', $transfer->id)->whereKeyNot($settlement->id)->exists()) {
                $settlement->update(['status' => 'rejected', 'rejection_reason' => 'Ce transfert a déjà servi à un autre règlement.']);
                $this->audit->record('settlement.rejected', $settlement, $settlement->rejection_reason, null, null, $settlement->business_id, 'system');

                return 'rejected';
            }

            $fromVerified = WalletAddress::query()
                ->where('business_id', $settlement->business_id)
                ->where('address', $transfer->from_address)
                ->where('verification_status', 'verified')
                ->exists();

            $settlement->update([
                'blockchain_transfer_id' => $transfer->id,
                'amount' => $transfer->amount,
                'status' => $fromVerified ? 'confirmed' : 'review_required',
                'verified_at' => now(),
            ]);
            $this->audit->record($fromVerified ? 'settlement.confirmed' : 'settlement.review_required', $settlement, null, null,
                ['amount' => $transfer->amount, 'from' => $transfer->from_address], $settlement->business_id, 'system');

            if ($fromVerified) {
                $this->credits->allocate(Business::findOrFail($settlement->business_id), $settlement->mode);
            }
            DB::afterCommit(fn () => $this->notify($settlement));

            return $settlement->status;
        });
    }

    public function approve(Settlement $settlement, string $reason, User $by): Settlement
    {
        if ($settlement->status !== 'review_required' || ! $settlement->blockchain_transfer_id) {
            throw new InvalidArgumentException('Seul un règlement vérifié on-chain en attente de contrôle peut être approuvé.');
        }

        return DB::transaction(function () use ($settlement, $reason, $by) {
            $settlement->update(['status' => 'confirmed', 'reviewed_by' => $by->id]);
            $this->audit->record('settlement.approved', $settlement, $reason, ['status' => 'review_required'], ['status' => 'confirmed'], $settlement->business_id);
            $this->credits->allocate(Business::findOrFail($settlement->business_id), $settlement->mode);
            DB::afterCommit(fn () => $this->notify($settlement));

            return $settlement;
        });
    }

    public function reject(Settlement $settlement, string $reason, User $by): Settlement
    {
        if (! in_array($settlement->status, ['submitted', 'verifying', 'review_required'], true)) {
            throw new InvalidArgumentException('Ce règlement ne peut plus être rejeté.');
        }

        $before = $settlement->status;
        $settlement->update(['status' => 'rejected', 'rejection_reason' => $reason, 'reviewed_by' => $by->id]);
        $this->audit->record('settlement.rejected', $settlement, $reason, ['status' => $before], ['status' => 'rejected'], $settlement->business_id);
        $this->notify($settlement);

        return $settlement;
    }

    private function notify(Settlement $settlement): void
    {
        $users = Business::findOrFail($settlement->business_id)->users()->get();
        Notification::send($users, new SettlementStatusNotification($settlement));
    }
}
