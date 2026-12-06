<?php

namespace App\Enums;

/** Statuts d'une demande de paiement. Graphe des transitions : docs/BLOCKCHAIN_DESIGN.md §7. */
enum PaymentStatus: string
{
    case Created = 'created';
    case Pending = 'pending';
    case Detected = 'detected';
    case Confirming = 'confirming';
    case Confirmed = 'confirmed';
    case Underpaid = 'underpaid';
    case Overpaid = 'overpaid';
    case Expired = 'expired';
    case Failed = 'failed';
    case Cancelled = 'cancelled';
    case ReviewRequired = 'review_required';

    /** @return list<self> */
    public static function active(): array
    {
        return [self::Created, self::Pending, self::Detected, self::Confirming, self::Underpaid];
    }

    /** @return list<self> */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::Created => [self::Pending, self::Cancelled],
            self::Pending => [self::Detected, self::Confirming, self::Expired, self::Cancelled, self::ReviewRequired, self::Failed],
            self::Detected => [self::Confirming, self::Confirmed, self::Underpaid, self::Overpaid, self::Failed, self::ReviewRequired],
            self::Confirming => [self::Confirmed, self::Underpaid, self::Overpaid, self::Failed, self::ReviewRequired],
            self::Underpaid => [self::Detected, self::Confirming, self::Confirmed, self::Overpaid, self::ReviewRequired],
            self::Expired => [self::ReviewRequired],
            self::ReviewRequired => [self::Confirmed, self::Underpaid, self::Overpaid, self::Expired, self::Failed],
            self::Confirmed, self::Overpaid, self::Failed, self::Cancelled => [],
        };
    }

    public function canTransitionTo(self $to): bool
    {
        return in_array($to, $this->allowedTransitions(), true);
    }

    /** Statuts déclenchant l'enregistrement d'une commission. */
    public function isFeeable(): bool
    {
        return in_array($this, [self::Confirmed, self::Overpaid], true);
    }
}
