<?php

namespace App\Domain\Payment;

use App\Domain\Developer\ApiException;
use App\Enums\PaymentStatus;
use App\Models\PaymentRequest;
use App\Models\WalletAddress;
use Brick\Math\BigInteger;

/**
 * Montant unique (D-004/D-005) : amount_expected = amount_requested + suffixe, le suffixe étant un
 * multiple de « step » compris entre step et max (unités de base). Un montant est bloqué tant que
 * la demande est active, en vérification, ou expirée mais encore en délai de grâce (paiement tardif).
 * L'index unique partiel payment_requests_active_amount_unique garantit l'unicité en cas de course.
 */
final class UniqueAmountAllocator
{
    public function allocate(WalletAddress $wallet, string $mode, BigInteger $requested): BigInteger
    {
        $step = (int) config('kassa.payments.unique_amount_step_units');
        $max = (int) config('kassa.payments.unique_amount_max_units');
        $low = $requested->plus($step);
        $high = $requested->plus($max);

        $blocked = PaymentRequest::query()
            ->where('wallet_address_id', $wallet->id)
            ->where('mode', $mode)
            ->whereBetween('amount_expected', [(string) $low, (string) $high])
            ->where(fn ($q) => $q
                ->whereIn('status', [...array_map(fn ($s) => $s->value, PaymentStatus::active()), PaymentStatus::ReviewRequired->value])
                ->orWhere(fn ($q) => $q->where('status', PaymentStatus::Expired->value)->where('grace_until', '>', now())))
            ->pluck('amount_expected')
            ->map(fn ($v) => (string) $v)
            ->flip();

        $free = [];
        for ($suffix = $step; $suffix <= $max; $suffix += $step) {
            $candidate = (string) $requested->plus($suffix);
            if (! isset($blocked[$candidate])) {
                $free[] = $candidate;
            }
        }

        if ($free === []) {
            throw ApiException::invalidRequest(409, 'unique_amount_exhausted',
                'Trop de demandes actives pour ce montant sur cette adresse. Réessayez après expiration de certaines demandes ou modifiez légèrement le montant.');
        }

        return BigInteger::of($free[random_int(0, count($free) - 1)]);
    }
}
