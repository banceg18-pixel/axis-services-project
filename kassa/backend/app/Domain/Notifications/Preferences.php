<?php

namespace App\Domain\Notifications;

/**
 * Préférences de notification d'un utilisateur (users.notification_preferences) :
 * {"payment_confirmed": bool, "payment_review": bool, "invoice_issued": bool, "invoice_due": bool, "security": bool}.
 * La notification in-app (base) est toujours enregistrée ; l'e-mail dépend de la préférence.
 */
final class Preferences
{
    public const DEFAULTS = [
        'payment_confirmed' => true,
        'payment_review' => true,
        'invoice_issued' => true,
        'invoice_due' => true,
        'security' => true,
    ];

    public static function wantsMail(object $notifiable, string $category): bool
    {
        $prefs = array_merge(self::DEFAULTS, (array) ($notifiable->notification_preferences ?? []));

        return (bool) ($prefs[$category] ?? false);
    }

    /** @return list<string> */
    public static function channels(object $notifiable, string $category): array
    {
        return self::wantsMail($notifiable, $category) ? ['database', 'mail'] : ['database'];
    }
}
