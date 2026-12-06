<?php

namespace App\Domain\Payment;

use App\Domain\Audit\AuditLogger;
use App\Domain\Blockchain\ProviderRegistry;
use App\Domain\Developer\ApiException;
use App\Domain\Payment\Events\UnderpaidAccepted;
use App\Enums\PaymentStatus;
use App\Models\Business;
use App\Models\PaymentRequest;
use App\Support\Money\Usdt;
use Brick\Math\BigInteger;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

/** Création et actions du commerçant sur les demandes de paiement. Les entrées sont déjà validées en forme. */
final class PaymentRequestService
{
    private const REFERENCE_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

    public function __construct(
        private readonly UniqueAmountAllocator $allocator,
        private readonly PaymentStateMachine $stateMachine,
        private readonly ProviderRegistry $providers,
        private readonly AuditLogger $audit,
    ) {}

    /**
     * @param  array{amount: string, merchant_order_ref?: ?string, description?: ?string, expires_in_minutes?: ?int, return_url?: ?string, metadata?: ?array}  $data
     */
    public function create(Business $business, string $mode, array $data, string $createdVia, ?string $idempotencyKeyId = null, string $actorType = 'user', ?string $actorId = null): PaymentRequest
    {
        if ($idempotencyKeyId !== null) {
            $existing = PaymentRequest::where('business_id', $business->id)->where('idempotency_key_id', $idempotencyKeyId)->first();
            if ($existing) {
                return $existing;
            }
        }

        if (! $business->isActive()) {
            throw ApiException::permission('account_suspended', 'Compte suspendu : la création de demandes de paiement est bloquée.');
        }

        $wallet = $business->primaryWallet();
        if ($wallet === null) {
            throw ApiException::invalidRequest(409, 'no_primary_wallet', 'Ajoutez une adresse de réception TRON principale avant de créer une demande.');
        }
        if ($mode === 'live') {
            if (! $wallet->isVerified()) {
                throw ApiException::invalidRequest(409, 'wallet_not_verified', 'Vérifiez le contrôle de votre adresse de réception avant d\'encaisser en production.');
            }
            if ($wallet->usable_from !== null && $wallet->usable_from->isFuture()) {
                throw ApiException::invalidRequest(409, 'wallet_cooling_down', 'Votre nouvelle adresse principale sera utilisable en production à partir du '.$wallet->usable_from->toIso8601String().'.');
            }
        }
        if (! $this->providers->isOperational($mode)) {
            throw ApiException::invalidRequest(409, 'blockchain_not_configured', 'Surveillance blockchain non configurée : aucune demande ne peut être créée dans ce mode.');
        }

        try {
            $requested = Usdt::toUnits((string) $data['amount']);
        } catch (InvalidArgumentException $e) {
            throw ApiException::invalidRequest(422, 'invalid_amount', $e->getMessage(), 'amount');
        }
        if (! $requested->isPositive() || $requested->isGreaterThan(BigInteger::of((string) config('kassa_payments.max_amount_units')))) {
            throw ApiException::invalidRequest(422, 'invalid_amount', 'Le montant doit être supérieur à 0 et au plus de '.Usdt::fromUnits((string) config('kassa_payments.max_amount_units')).' USDT.', 'amount');
        }

        $expiry = (int) ($data['expires_in_minutes'] ?? config('kassa.payments.default_expiry_minutes'));
        if ($expiry < config('kassa.payments.min_expiry_minutes') || $expiry > config('kassa.payments.max_expiry_minutes')) {
            throw ApiException::invalidRequest(422, 'invalid_expiry', 'Durée d\'expiration hors limites.', 'expires_in_minutes');
        }
        $expiresAt = now()->addMinutes($expiry);

        for ($attempt = 1; ; $attempt++) {
            $expected = $this->allocator->allocate($wallet, $mode, $requested);
            try {
                $request = DB::transaction(function () use ($business, $wallet, $mode, $data, $requested, $expected, $expiresAt, $createdVia, $idempotencyKeyId, $actorType, $actorId) {
                    $request = PaymentRequest::create([
                        'business_id' => $business->id,
                        'wallet_address_id' => $wallet->id,
                        'reference' => $this->reference(),
                        'mode' => $mode,
                        'merchant_order_ref' => $data['merchant_order_ref'] ?? null,
                        'description' => $data['description'] ?? null,
                        'amount_requested' => (string) $requested,
                        'amount_expected' => (string) $expected,
                        'amount_received' => '0',
                        'status' => PaymentStatus::Created,
                        'expires_at' => $expiresAt,
                        'grace_until' => $expiresAt->copy()->addHours((int) config('kassa.tron.late_payment_grace_hours')),
                        'return_url' => $data['return_url'] ?? null,
                        'metadata' => $data['metadata'] ?? null,
                        'idempotency_key_id' => $idempotencyKeyId,
                        'created_via' => $createdVia,
                    ]);
                    $this->stateMachine->recordCreation($request, $actorType, $actorId);

                    return $this->stateMachine->transition($request, PaymentStatus::Pending, 'Demande exposée au paiement.', $actorType, $actorId);
                });
                break;
            } catch (UniqueConstraintViolationException $e) {
                if ($attempt >= 5) {
                    throw ApiException::invalidRequest(409, 'unique_amount_conflict', 'Impossible d\'attribuer un montant unique. Réessayez.');
                }
            }
        }

        return $request;
    }

    public function cancel(PaymentRequest $request, string $actorType, ?string $actorId): PaymentRequest
    {
        if (! in_array($request->status, [PaymentStatus::Created, PaymentStatus::Pending], true) || $request->payments()->exists()) {
            throw ApiException::invalidRequest(409, 'not_cancellable', 'Seule une demande en attente, sans transfert reçu, peut être annulée.');
        }

        return $this->stateMachine->transition($request, PaymentStatus::Cancelled, 'Annulée par le commerçant.', $actorType, $actorId);
    }

    /** Le commerçant accepte le montant reçu : le statut reste underpaid, la décision est tracée et notifiée. */
    public function acceptUnderpaid(PaymentRequest $request, string $actorType, ?string $actorId): PaymentRequest
    {
        DB::transaction(function () use ($request, $actorType, $actorId) {
            $locked = PaymentRequest::whereKey($request->id)->lockForUpdate()->firstOrFail();
            if ($locked->status !== PaymentStatus::Underpaid || $locked->underpaid_accepted_at !== null) {
                throw ApiException::invalidRequest(409, 'not_underpaid', 'Seul un paiement insuffisant, non encore accepté, peut être accepté.');
            }
            $locked->update(['underpaid_accepted_at' => now(), 'underpaid_accepted_by' => $actorType === 'user' ? $actorId : null]);
            $this->audit->record('payment.underpaid_accepted', $locked, 'Montant reçu accepté par le commerçant.',
                ['amount_expected' => $locked->amount_expected], ['amount_received' => $locked->amount_received],
                $locked->business_id, $actorType, $actorId);

            DB::afterCommit(fn () => UnderpaidAccepted::dispatch($locked->fresh()));
            $request->setRawAttributes($locked->getAttributes(), true);
        });

        return $request;
    }

    /** Référence publique : 22 caractères base62 tirés d'un générateur cryptographique (~131 bits). */
    private function reference(): string
    {
        $out = '';
        for ($i = 0; $i < 22; $i++) {
            $out .= self::REFERENCE_ALPHABET[random_int(0, 61)];
        }

        return $out;
    }
}
