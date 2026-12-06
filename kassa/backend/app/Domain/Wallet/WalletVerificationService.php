<?php

namespace App\Domain\Wallet;

use App\Domain\Audit\AuditLogger;
use App\Domain\Blockchain\Contracts\VerifiesTransfers;
use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Identity\Exceptions\AccountActionRefused;
use App\Domain\Platform\PlatformSettings;
use App\Domain\Wallet\Crypto\TronMessageSignature;
use App\Domain\Wallet\Notifications\WalletVerified;
use App\Models\User;
use App\Models\WalletAddress;
use Illuminate\Support\Facades\DB;

/**
 * Preuve de contrôle d'une adresse (docs/BLOCKCHAIN_DESIGN.md §4). Une simple saisie ne prouve rien :
 * l'adresse n'est « vérifiée » qu'après une signature valide ou un micro-transfert observé on-chain.
 */
final class WalletVerificationService
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly PlatformSettings $settings,
        private readonly VerifiesTransfers $verifier,
        private readonly WalletService $wallets,
    ) {}

    /** @return array{message: string, expires_at: string} */
    public function createSignatureChallenge(WalletAddress $wallet): array
    {
        $this->assertVerifiable($wallet);

        $expiresAt = now()->addMinutes(config('kassa_accounts.signature_challenge_ttl_minutes'));
        $message = implode("\n", [
            'Kassa : vérification de l\'adresse '.$wallet->address,
            'Entreprise : '.$wallet->business_id,
            'Nonce : '.bin2hex(random_bytes(16)),
            'Expire le : '.$expiresAt->toIso8601String(),
            'Cette signature ne donne à Kassa aucun accès à vos fonds.',
        ]);

        $wallet->update([
            'verification_status' => 'pending',
            'verification_method' => 'signature',
            'verification_challenge' => $message,
            'verification_amount_sun' => null,
            'verification_expires_at' => $expiresAt,
        ]);

        return ['message' => $message, 'expires_at' => $expiresAt->toIso8601String()];
    }

    public function verifySignature(WalletAddress $wallet, string $signature, User $by): WalletAddress
    {
        $this->assertVerifiable($wallet);
        $this->assertPendingChallenge($wallet, 'signature');

        try {
            $signer = TronMessageSignature::recoverAddress($wallet->verification_challenge, $signature);
        } catch (\InvalidArgumentException $e) {
            $this->fail($wallet, 'signature_malformed');

            throw new AccountActionRefused('Signature illisible : copiez la signature complète produite par votre portefeuille.', 'signature_malformed');
        }

        if (! $signer->equals(TronAddress::fromBase58($wallet->address))) {
            $this->fail($wallet, 'signature_address_mismatch');

            throw new AccountActionRefused('Cette signature n\'a pas été produite par l\'adresse '.$wallet->address.'.', 'signature_address_mismatch');
        }

        return $this->markVerified($wallet, 'signature', null, $by);
    }

    /** @return array{to_address: string, amount_sun: string, amount_trx: string, expires_at: string} */
    public function createTransferChallenge(WalletAddress $wallet): array
    {
        $this->assertVerifiable($wallet);
        $kassaAddress = $this->kassaVerificationAddress();

        $amount = config('kassa_accounts.transfer_challenge_base_sun') + random_int(1, config('kassa_accounts.transfer_challenge_max_extra_sun'));
        $expiresAt = now()->addHours(config('kassa_accounts.transfer_challenge_ttl_hours'));

        $wallet->update([
            'verification_status' => 'pending',
            'verification_method' => 'micro_transfer',
            'verification_challenge' => null,
            'verification_amount_sun' => (string) $amount,
            'verification_expires_at' => $expiresAt,
        ]);

        return [
            'to_address' => $kassaAddress->base58,
            'amount_sun' => (string) $amount,
            'amount_trx' => number_format($amount / 1_000_000, 6, '.', ''),
            'expires_at' => $expiresAt->toIso8601String(),
        ];
    }

    public function verifyTransfer(WalletAddress $wallet, string $txHash, string $mode, User $by): WalletAddress
    {
        $this->assertVerifiable($wallet);
        $this->assertPendingChallenge($wallet, 'micro_transfer');
        $kassaAddress = $this->kassaVerificationAddress();

        $usedElsewhere = WalletAddress::where('verification_tx_hash', $txHash)->whereKeyNot($wallet->getKey())->exists();
        if ($usedElsewhere) {
            throw new AccountActionRefused('Cette transaction a déjà servi à une autre vérification.', 'transfer_already_used');
        }

        try {
            $transfer = $this->verifier->verifyTrxTransfer($txHash, TronAddress::fromBase58($wallet->address), $kassaAddress, $mode);
        } catch (ProviderUnavailable) {
            throw new AccountActionRefused('La vérification blockchain est momentanément indisponible. Réessayez dans quelques minutes.', 'provider_unavailable', 503);
        }

        if ($transfer === null || $transfer->tx_status !== 'success') {
            $this->fail($wallet, 'transfer_not_found');

            throw new AccountActionRefused('Aucun transfert de TRX valide depuis votre adresse vers l\'adresse de vérification Kassa dans cette transaction.', 'transfer_not_found');
        }

        if ((string) $transfer->amount !== (string) $wallet->verification_amount_sun) {
            $this->fail($wallet, 'transfer_amount_mismatch');

            throw new AccountActionRefused('Le montant envoyé ne correspond pas au montant demandé.', 'transfer_amount_mismatch');
        }

        $issuedAt = $wallet->verification_expires_at->copy()->subHours(config('kassa_accounts.transfer_challenge_ttl_hours'));
        if ($transfer->block_timestamp === null || $transfer->block_timestamp->lt($issuedAt) || $transfer->block_timestamp->gt($wallet->verification_expires_at)) {
            $this->fail($wallet, 'transfer_outside_window');

            throw new AccountActionRefused('Ce transfert a été effectué en dehors de la période de vérification.', 'transfer_outside_window');
        }

        if ($transfer->finality !== 'solidified') {
            throw new AccountActionRefused('Le transfert n\'est pas encore définitif sur la blockchain. Réessayez dans une minute.', 'transfer_not_final', 409);
        }

        return $this->markVerified($wallet, 'micro_transfer', $txHash, $by);
    }

    private function markVerified(WalletAddress $wallet, string $method, ?string $txHash, User $by): WalletAddress
    {
        DB::transaction(function () use ($wallet, $method, $txHash) {
            $usableFrom = $wallet->is_primary ? $this->wallets->usableFromFor($wallet) : null;

            $wallet->update([
                'verification_status' => 'verified',
                'verification_method' => $method,
                'verification_challenge' => null,
                'verification_expires_at' => null,
                'verification_tx_hash' => $txHash,
                'verified_at' => now(),
                'usable_from' => $usableFrom,
            ]);

            $this->audit->record('wallet.verified', $wallet, businessId: $wallet->business_id, after: ['address' => $wallet->address, 'method' => $method, 'tx_hash' => $txHash]);
        });

        $by->notify(new WalletVerified($wallet));

        return $wallet->refresh();
    }

    private function fail(WalletAddress $wallet, string $reason): void
    {
        $this->audit->record('wallet.verification_failed', $wallet, $reason, businessId: $wallet->business_id);
    }

    private function assertVerifiable(WalletAddress $wallet): void
    {
        if ($wallet->archived_at !== null) {
            throw new AccountActionRefused('Cette adresse est archivée.', 'wallet_archived', 409);
        }
        if ($wallet->isVerified()) {
            throw new AccountActionRefused('Cette adresse est déjà vérifiée.', 'wallet_already_verified', 409);
        }
    }

    private function assertPendingChallenge(WalletAddress $wallet, string $method): void
    {
        if ($wallet->verification_status !== 'pending' || $wallet->verification_method !== $method || $wallet->verification_expires_at === null) {
            throw new AccountActionRefused('Aucune vérification de ce type n\'est en cours : demandez un nouveau défi.', 'no_pending_challenge', 409);
        }
        if ($wallet->verification_expires_at->isPast()) {
            $wallet->update(['verification_status' => 'failed']);
            $this->fail($wallet, 'challenge_expired');

            throw new AccountActionRefused('Le défi de vérification a expiré : demandez-en un nouveau.', 'challenge_expired', 410);
        }
    }

    private function kassaVerificationAddress(): TronAddress
    {
        return $this->settings->address(PlatformSettings::WALLET_VERIFICATION_ADDRESS)
            ?? throw new AccountActionRefused('Vérification par transfert non configurée. Utilisez la vérification par signature ou contactez l\'assistance.', 'transfer_verification_not_configured', 409);
    }
}
