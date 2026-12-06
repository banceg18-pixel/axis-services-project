<?php

namespace App\Domain\Wallet;

use App\Domain\Audit\AuditLogger;
use App\Domain\Identity\Exceptions\AccountActionRefused;
use App\Domain\Wallet\Notifications\PrimaryWalletChanged;
use App\Enums\PaymentStatus;
use App\Models\Business;
use App\Models\User;
use App\Models\WalletAddress;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Adresses de réception TRON d'un commerçant. Kassa ne stocke que des adresses publiques :
 * jamais de clé privée, de phrase de récupération ni de mot de passe de portefeuille.
 */
final class WalletService
{
    public const NETWORK = 'tron-mainnet';

    public function __construct(private readonly AuditLogger $audit) {}

    public function add(Business $business, string $address, string $label): WalletAddress
    {
        try {
            $tron = TronAddress::fromBase58($address);
        } catch (\InvalidArgumentException $e) {
            throw ValidationException::withMessages(['address' => $e->getMessage()]);
        }

        return DB::transaction(function () use ($business, $tron, $label) {
            // Ne révèle pas à qui appartient une adresse déjà enregistrée.
            $taken = WalletAddress::where('network', self::NETWORK)->where('address', $tron->base58)
                ->whereNull('archived_at')->lockForUpdate()->exists();
            if ($taken) {
                throw ValidationException::withMessages(['address' => 'Cette adresse est déjà enregistrée sur Kassa.']);
            }

            $hasPrimary = $business->walletAddresses()->where('is_primary', true)->whereNull('archived_at')->exists();

            $wallet = $business->walletAddresses()->create([
                'network' => self::NETWORK,
                'address' => $tron->base58,
                'label' => $label,
                'is_primary' => ! $hasPrimary,
                'verification_status' => 'unverified',
            ]);

            $this->audit->record('wallet.added', $wallet, businessId: $business->id, after: ['address' => $wallet->address, 'label' => $label, 'is_primary' => $wallet->is_primary]);

            return $wallet;
        });
    }

    public function rename(WalletAddress $wallet, string $label): WalletAddress
    {
        $before = $wallet->label;
        $wallet->update(['label' => $label]);
        $this->audit->record('wallet.renamed', $wallet, businessId: $wallet->business_id, before: ['label' => $before], after: ['label' => $label]);

        return $wallet;
    }

    /** Change l'adresse principale. Si l'entreprise avait déjà une adresse vérifiée, un délai de sécurité s'applique. */
    public function setPrimary(WalletAddress $wallet, User $by): WalletAddress
    {
        $this->assertNotArchived($wallet);

        return DB::transaction(function () use ($wallet, $by) {
            $previous = WalletAddress::where('business_id', $wallet->business_id)->where('network', $wallet->network)
                ->where('is_primary', true)->whereNull('archived_at')->lockForUpdate()->first();

            if ($previous?->is($wallet)) {
                return $wallet;
            }

            $previous?->update(['is_primary' => false]);
            $wallet->update([
                'is_primary' => true,
                'usable_from' => $wallet->isVerified() ? $this->usableFromFor($wallet) : null,
            ]);

            $this->audit->record('wallet.primary_changed', $wallet, businessId: $wallet->business_id,
                before: ['primary_wallet_id' => $previous?->id, 'address' => $previous?->address],
                after: ['primary_wallet_id' => $wallet->id, 'address' => $wallet->address, 'usable_from' => $wallet->usable_from?->toIso8601String()]);

            $by->notify(new PrimaryWalletChanged($wallet, $previous?->address));

            return $wallet->refresh();
        });
    }

    public function archive(WalletAddress $wallet): void
    {
        $this->assertNotArchived($wallet);

        $hasActiveRequests = $wallet->paymentRequests()
            ->whereIn('status', array_map(fn (PaymentStatus $s) => $s->value, [...PaymentStatus::active(), PaymentStatus::ReviewRequired]))
            ->exists();
        if ($hasActiveRequests) {
            throw new AccountActionRefused('Cette adresse a des demandes de paiement en cours : attendez leur clôture avant de l\'archiver.', 'wallet_has_active_requests', 409);
        }

        $wallet->update(['archived_at' => now(), 'is_primary' => false]);
        $this->audit->record('wallet.archived', $wallet, businessId: $wallet->business_id, after: ['address' => $wallet->address]);
    }

    /**
     * Date à partir de laquelle une adresse principale vérifiée peut servir en production :
     * immédiate pour la première adresse vérifiée de l'entreprise, différée ensuite (D-022).
     */
    public function usableFromFor(WalletAddress $wallet): \DateTimeInterface
    {
        $hadOtherVerified = WalletAddress::where('business_id', $wallet->business_id)
            ->whereKeyNot($wallet->getKey())
            ->where('verification_status', 'verified')
            ->exists();

        return $hadOtherVerified ? now()->addHours(config('kassa_accounts.primary_wallet_delay_hours')) : now();
    }

    private function assertNotArchived(WalletAddress $wallet): void
    {
        if ($wallet->archived_at !== null) {
            throw new AccountActionRefused('Cette adresse est archivée.', 'wallet_archived', 409);
        }
    }
}
