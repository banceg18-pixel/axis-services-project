<?php

namespace App\Domain\Wallet\Notifications;

use App\Models\WalletAddress;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Alerte de sécurité : toujours envoyée, quelles que soient les préférences de notification. */
final class PrimaryWalletChanged extends Notification
{
    use Queueable;

    public function __construct(public readonly WalletAddress $wallet, public readonly ?string $previousAddress) {}

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $mail = (new MailMessage)
            ->subject('Kassa : adresse de réception principale modifiée')
            ->line('L\'adresse de réception principale de votre compte Kassa a été modifiée.')
            ->line('Nouvelle adresse : '.$this->wallet->address);

        if ($this->previousAddress) {
            $mail->line('Ancienne adresse : '.$this->previousAddress);
        }
        if ($this->wallet->usable_from?->isFuture()) {
            $mail->line('Par sécurité, elle ne servira aux paiements en production qu\'à partir du '.$this->wallet->usable_from->format('d/m/Y à H:i').' (UTC).');
        }

        return $mail->line('Si vous n\'êtes pas à l\'origine de ce changement, sécurisez votre compte et contactez l\'assistance immédiatement.');
    }

    /** @return array<string, mixed> */
    public function toArray(object $notifiable): array
    {
        return ['kind' => 'wallet.primary_changed', 'wallet_id' => $this->wallet->id, 'address' => $this->wallet->address, 'previous_address' => $this->previousAddress];
    }
}
