<?php

namespace App\Notifications\Platform;

use App\Domain\Notifications\Preferences;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Paiement confirmé ou nécessitant une vérification manuelle. */
final class PaymentStatusNotification extends Notification
{
    public function __construct(
        public readonly string $paymentRequestId,
        public readonly string $reference,
        public readonly string $status,
        public readonly string $amount,
        public readonly string $mode,
    ) {}

    public function via(object $notifiable): array
    {
        return Preferences::channels($notifiable, $this->status === 'confirmed' ? 'payment_confirmed' : 'payment_review');
    }

    public function toMail(object $notifiable): MailMessage
    {
        $prefix = $this->mode === 'test' ? '[Test] ' : '';

        return (new MailMessage)
            ->subject($prefix.$this->title())
            ->line($this->message())
            ->action('Voir le paiement', rtrim((string) config('kassa.frontend_url'), '/').'/app/payments?reference='.$this->reference);
    }

    public function toArray(object $notifiable): array
    {
        return [
            'kind' => 'payment_'.$this->status,
            'title' => $this->title(),
            'message' => $this->message(),
            'payment_request_id' => $this->paymentRequestId,
            'reference' => $this->reference,
            'mode' => $this->mode,
        ];
    }

    private function title(): string
    {
        return $this->status === 'confirmed' ? 'Paiement confirmé' : 'Paiement à vérifier';
    }

    private function message(): string
    {
        return $this->status === 'confirmed'
            ? "Le paiement {$this->reference} de {$this->amount} USDT est confirmé sur la blockchain."
            : "Le paiement {$this->reference} nécessite une vérification manuelle (montant ou délai inattendu).";
    }
}
