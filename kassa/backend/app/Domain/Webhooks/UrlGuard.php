<?php

namespace App\Domain\Webhooks;

/**
 * Protection SSRF des webhooks sortants : refuse les destinations sur des réseaux privés,
 * locaux, link-local (dont 169.254.169.254, métadonnées cloud) ou réservés.
 * Active en production (config kassa_developer.webhooks.block_private_networks).
 */
final class UrlGuard
{
    /** @return string|null motif du refus, ou null si l'URL est autorisée */
    public function refusalReason(string $url): ?string
    {
        $parts = parse_url($url);
        $scheme = strtolower($parts['scheme'] ?? '');
        $host = $parts['host'] ?? null;

        if (! in_array($scheme, ['https', 'http'], true) || ! $host) {
            return 'URL invalide.';
        }
        if (isset($parts['user']) || isset($parts['pass'])) {
            return 'Les identifiants dans l\'URL ne sont pas autorisés.';
        }
        if (! config('kassa_developer.webhooks.block_private_networks')) {
            return null;
        }
        if ($scheme !== 'https') {
            return 'HTTPS obligatoire.';
        }

        $host = trim($host, '[]');
        $ips = filter_var($host, FILTER_VALIDATE_IP) ? [$host] : $this->resolve($host);
        if ($ips === []) {
            return 'Nom de domaine introuvable.';
        }

        foreach ($ips as $ip) {
            if (! $this->isPublic($ip)) {
                return 'Destination sur un réseau privé ou réservé refusée.';
            }
        }

        return null;
    }

    public function isPublic(string $ip): bool
    {
        return filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) !== false
            && ! str_starts_with(strtolower($ip), 'fe80:')   // link-local IPv6
            && ! str_starts_with($ip, '100.64.');             // CGNAT
    }

    /** @return list<string> */
    private function resolve(string $host): array
    {
        $ips = gethostbynamel($host) ?: [];
        $v6 = @dns_get_record($host, DNS_AAAA) ?: [];
        foreach ($v6 as $record) {
            if (isset($record['ipv6'])) {
                $ips[] = $record['ipv6'];
            }
        }

        return array_values(array_unique($ips));
    }
}
