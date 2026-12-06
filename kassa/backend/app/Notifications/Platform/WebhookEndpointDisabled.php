<?php

namespace App\Notifications\Platform;

use App\Domain\Notifications\Preferences;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

final class WebhookEndpointDisabled extends Notification
{
    public function __construct(public readonly string $endpointId, public readonly string $url) {}

    public function via(object $notifiable): array
    {
        return Preferences::channels($notifiable, 'security');
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Kassa — point de terminaison webhook désactivé')
            ->line("Les envois vers {$this->url} échouent depuis plus de 72 heures. Ce point de terminaison a été désactivé.")
            ->line('Corrigez l\'URL ou le serveur, puis réactivez-le depuis l\'espace Développeurs.')
            ->action('Ouvrir les webhooks', rtrim((string) config('kassa.frontend_url'), '/').'/app/webhooks');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'kind' => 'webhook_endpoint_disabled',
            'title' => 'Webhook désactivé',
            'message' => "Les envois vers {$this->url} échouent depuis plus de 72 heures.",
            'webhook_endpoint_id' => $this->endpointId,
        ];
    }
}
