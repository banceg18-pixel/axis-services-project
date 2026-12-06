<?php

namespace App\Domain\Payment;

use App\Domain\Payment\Exceptions\InvalidPaymentTransition;
use App\Enums\PaymentStatus;
use App\Events\PaymentStatusChanged;
use App\Models\PaymentRequest;
use App\Models\PaymentStatusHistory;
use Illuminate\Support\Facades\DB;

/**
 * Seul point d'écriture du statut d'une demande de paiement : verrou de ligne, contrôle du graphe
 * de transitions, historique append-only, événement PaymentStatusChanged après commit.
 */
final class PaymentStateMachine
{
    public function transition(PaymentRequest $request, PaymentStatus $to, string $reason, string $actorType = 'system', ?string $actorId = null): PaymentRequest
    {
        $fresh = DB::transaction(function () use ($request, $to, $reason, $actorType, $actorId) {
            /** @var PaymentRequest $locked */
            $locked = PaymentRequest::whereKey($request->getKey())->lockForUpdate()->firstOrFail();
            $from = $locked->status;

            if ($from === $to) {
                return $locked;
            }
            if (! $from->canTransitionTo($to)) {
                throw new InvalidPaymentTransition($from, $to);
            }

            $changes = ['status' => $to];
            if ($to === PaymentStatus::Detected && $locked->detected_at === null) {
                $changes['detected_at'] = now();
            }
            if (in_array($to, [PaymentStatus::Confirmed, PaymentStatus::Overpaid], true)) {
                $changes['confirmed_at'] = now();
            }
            $locked->update($changes);

            $this->record($locked, $from, $to, $reason, $actorType, $actorId);

            return $locked;
        });

        $request->setRawAttributes($fresh->getAttributes(), true);

        return $request;
    }

    /** Historise la création (null → created) ; utilisé uniquement à l'insertion. */
    public function recordCreation(PaymentRequest $request, string $actorType, ?string $actorId): void
    {
        $this->record($request, null, PaymentStatus::Created, 'Demande créée.', $actorType, $actorId);
    }

    private function record(PaymentRequest $request, ?PaymentStatus $from, PaymentStatus $to, string $reason, string $actorType, ?string $actorId): void
    {
        PaymentStatusHistory::create([
            'payment_request_id' => $request->id,
            'from_status' => $from?->value,
            'to_status' => $to->value,
            'reason' => $reason,
            'actor_type' => $actorType,
            'actor_id' => $actorId,
            'created_at' => now(),
        ]);

        DB::afterCommit(fn () => PaymentStatusChanged::dispatch($request->fresh(), $from, $to));
    }
}
