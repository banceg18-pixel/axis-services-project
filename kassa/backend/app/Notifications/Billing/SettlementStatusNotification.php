<?php

namespace App\Notifications\Billing;

use App\Models\Settlement;
use App\Support\Money\Usdt;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Résultat de la vérification d'un règlement de commissions. */
final class SettlementStatusNotification extends Notification
{
    public function __construct(public readonly Settlement $settlement) {}

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $message = (new MailMessage)->subject('Règlement de commissions : '.$this->label());

        return match ($this->settlement->status) {
            'confirmed' => $message->line('Votre règlement de '.Usdt::fromUnits($this->settlement->amount).' USDT a été vérifié sur la blockchain et imputé sur vos factures.'),
            'review_required' => $message->line('Le transfert a été trouvé sur la blockchain mais provient d\'une adresse non vérifiée : un contrôle manuel est en cours.'),
            default => $message->line('Votre règlement n\'a pas pu être validé : '.($this->settlement->rejection_reason ?? 'motif non précisé').'.'),
        };
    }

    public function toArray(object $notifiable): array
    {
        return [
            'kind' => 'settlement.'.$this->settlement->status,
            'settlement_id' => $this->settlement->id,
            'tx_hash' => $this->settlement->submitted_tx_hash,
            'status' => $this->settlement->status,
        ];
    }

    private function label(): string
    {
        return match ($this->settlement->status) {
            'confirmed' => 'confirmé',
            'review_required' => 'vérification manuelle',
            default => 'rejeté',
        };
    }
}
