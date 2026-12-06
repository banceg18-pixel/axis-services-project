<?php

namespace App\Notifications\Billing;

use App\Models\Invoice;
use App\Support\Money\Usdt;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Relance de facture de commissions, avant ou après l'échéance. */
final class InvoiceReminderNotification extends Notification
{
    /** @param  int  $daysFromDue  jours relatifs à l'échéance (négatif = avant) */
    public function __construct(public readonly Invoice $invoice, public readonly int $daysFromDue) {}

    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $amount = Usdt::fromUnits($this->invoice->outstanding()).' USDT';
        $when = match (true) {
            $this->daysFromDue < 0 => 'arrive à échéance le '.$this->invoice->due_at->format('d/m/Y'),
            $this->daysFromDue === 0 => 'arrive à échéance aujourd\'hui',
            default => 'est en retard depuis le '.$this->invoice->due_at->format('d/m/Y'),
        };

        return (new MailMessage)
            ->subject("Facture {$this->invoice->number} : {$amount} à régler")
            ->line("Votre facture de commissions {$this->invoice->number} {$when}.")
            ->line("Reste à régler : {$amount}.")
            ->action('Voir la facture', rtrim((string) config('kassa.frontend_url'), '/').'/app/invoices/'.$this->invoice->id)
            ->line('Le règlement n\'est pris en compte qu\'après vérification de la transaction sur la blockchain.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'kind' => 'invoice.reminder',
            'invoice_id' => $this->invoice->id,
            'number' => $this->invoice->number,
            'outstanding' => Usdt::json($this->invoice->outstanding()),
            'due_at' => $this->invoice->due_at?->toIso8601String(),
            'days_from_due' => $this->daysFromDue,
        ];
    }
}
