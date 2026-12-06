<?php

namespace App\Domain\Developer;

use App\Domain\Audit\AuditLogger;
use App\Models\ApiKey;
use App\Models\Business;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Clés API : « kssa_{mode}_{prefix8}_{secret32} ». Seule l'empreinte SHA-256 du secret est stockée
 * (secret aléatoire de 190 bits : un hachage rapide est adapté) ; la clé complète n'est rendue qu'à la création.
 */
final class ApiKeyService
{
    public function __construct(private readonly AuditLogger $audit) {}

    /** @return array{prefix: string, secret: string, mode: string}|null */
    public static function parse(string $token): ?array
    {
        if (! preg_match('/^(kssa_(test|live)_[A-Za-z0-9]{8})_([A-Za-z0-9]{32})$/', $token, $m)) {
            return null;
        }

        return ['prefix' => $m[1], 'mode' => $m[2], 'secret' => $m[3]];
    }

    /**
     * @param  list<string>  $scopes
     * @return array{0: ApiKey, 1: string} la clé et sa valeur complète (à afficher une seule fois)
     */
    public function create(Business $business, User $by, string $name, string $mode, array $scopes): array
    {
        do {
            $prefix = "kssa_{$mode}_".Str::random(8);
        } while (ApiKey::where('prefix', $prefix)->exists());

        $secret = Str::random(32);

        $apiKey = ApiKey::create([
            'business_id' => $business->id,
            'mode' => $mode,
            'name' => $name,
            'prefix' => $prefix,
            'secret_hash' => hash('sha256', $secret),
            'last_four' => substr($secret, -4),
            'scopes' => array_values(array_unique($scopes)),
            'created_by' => $by->id,
        ]);

        $this->audit->record('api_key.created', $apiKey, null, null, $this->summary($apiKey), $business->id, 'user', $by->id);

        return [$apiKey, "{$prefix}_{$secret}"];
    }

    /** Remplace une clé : la nouvelle hérite du nom, du mode et des scopes ; l'ancienne expire après le délai de grâce ou immédiatement. */
    public function roll(ApiKey $old, User $by, bool $immediately): array
    {
        return DB::transaction(function () use ($old, $by, $immediately) {
            [$new, $plain] = $this->create($old->business, $by, $old->name, $old->mode, $old->scopes);

            $immediately
                ? $old->forceFill(['revoked_at' => now()])->save()
                : $old->forceFill(['expires_at' => now()->addHours((int) config('kassa_developer.api_keys.roll_grace_hours'))])->save();

            $this->audit->record('api_key.rolled', $old, $immediately ? 'Révocation immédiate' : 'Expiration après délai de grâce', null, ['replaced_by' => $new->id], $old->business_id, 'user', $by->id);

            return [$new, $plain];
        });
    }

    public function revoke(ApiKey $apiKey, User $by): void
    {
        if ($apiKey->revoked_at) {
            return;
        }

        $apiKey->forceFill(['revoked_at' => now()])->save();
        $this->audit->record('api_key.revoked', $apiKey, null, null, $this->summary($apiKey), $apiKey->business_id, 'user', $by->id);
    }

    private function summary(ApiKey $apiKey): array
    {
        return ['name' => $apiKey->name, 'mode' => $apiKey->mode, 'prefix' => $apiKey->prefix, 'scopes' => $apiKey->scopes];
    }
}
