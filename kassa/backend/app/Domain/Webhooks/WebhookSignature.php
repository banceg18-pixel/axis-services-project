<?php

namespace App\Domain\Webhooks;

/**
 * Signature des webhooks sortants.
 *
 * En-têtes envoyés :
 *   Kassa-Event-Id:  evt_…
 *   Kassa-Timestamp: 1730246400
 *   Kassa-Signature: t=1730246400,v1=<hex HMAC-SHA256(secret, "{t}.{corps brut}")>
 * Pendant une rotation de secret, plusieurs « v1= » peuvent être présents (un par secret valide).
 *
 * Le destinataire recalcule le HMAC sur le corps BRUT reçu, compare en temps constant et refuse
 * un horodatage trop ancien (protection contre le rejeu), puis déduplique sur Kassa-Event-Id.
 */
final class WebhookSignature
{
    public static function sign(string $payload, string $secret, int $timestamp): string
    {
        return hash_hmac('sha256', $timestamp.'.'.$payload, $secret);
    }

    /** @param list<string> $secrets */
    public static function header(string $payload, array $secrets, int $timestamp): string
    {
        $parts = ['t='.$timestamp];
        foreach ($secrets as $secret) {
            $parts[] = 'v1='.self::sign($payload, $secret, $timestamp);
        }

        return implode(',', $parts);
    }

    public static function verify(string $payload, string $header, string $secret, int $tolerance = 300, ?int $now = null): bool
    {
        $timestamp = null;
        $signatures = [];
        foreach (explode(',', $header) as $part) {
            [$key, $value] = array_pad(explode('=', trim($part), 2), 2, '');
            if ($key === 't' && ctype_digit($value)) {
                $timestamp = (int) $value;
            } elseif ($key === 'v1' && $value !== '') {
                $signatures[] = $value;
            }
        }

        if ($timestamp === null || $signatures === []) {
            return false;
        }
        if (abs(($now ?? time()) - $timestamp) > $tolerance) {
            return false; // horodatage hors tolérance : rejeu possible
        }

        $expected = self::sign($payload, $secret, $timestamp);
        foreach ($signatures as $signature) {
            if (hash_equals($expected, $signature)) {
                return true;
            }
        }

        return false;
    }
}
