<?php

namespace App\Domain\Wallet\Notifications;

use App\Models\WalletAddress;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

final class WalletVerified extends Notification
{
    use Queueable;

    public function __construct(public readonly WalletAddress $wallet) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Kassa : adresse vérifiée')
            ->line('Le contrôle de votre adresse « '.$this->wallet->label.' » a été vérifié.')
            ->line('Adresse : '.$this->wallet->address)
            ->line('Kassa ne détient aucune clé : les paiements arrivent directement sur votre portefeuille.');
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        return ['kind' => 'wallet.verified', 'wallet_id' => $this->wallet->id, 'address' => $this->wallet->address];
    }
}
