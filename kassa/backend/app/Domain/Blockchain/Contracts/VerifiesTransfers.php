<?php

namespace App\Domain\Blockchain\Contracts;

use App\Domain\Blockchain\Exceptions\ProviderUnavailable;
use App\Domain\Wallet\TronAddress;
use App\Models\BlockchainTransfer;

/**
 * Vérification indépendante d'une transaction auprès du fournisseur blockchain configuré
 * (docs/BLOCKCHAIN_DESIGN.md §6.2). Utilisé par les paiements, les règlements de commissions
 * et la preuve de contrôle d'adresse. Le transfert vérifié est enregistré (idempotent).
 *
 * Retourne null si la transaction n'existe pas ou ne correspond pas (mauvais contrat, mauvais
 * destinataire, transaction échouée…). La finalité est dans BlockchainTransfer::finality.
 */
interface VerifiesTransfers
{
    /**
     * Transfert USDT TRC-20 (contrat configuré) vers $to dans la transaction $txHash.
     * $mode = 'test' n'accepte que des transferts simulés, 'live' que des transferts réels.
     *
     * @throws ProviderUnavailable
     */
    public function verifyUsdtTransfer(string $txHash, TronAddress $to, string $mode): ?BlockchainTransfer;

    /**
     * Transfert de TRX natif $from → $to dans la transaction $txHash (preuve de contrôle d'adresse).
     *
     * @throws ProviderUnavailable
     */
    public function verifyTrxTransfer(string $txHash, TronAddress $from, TronAddress $to, string $mode): ?BlockchainTransfer;
}
