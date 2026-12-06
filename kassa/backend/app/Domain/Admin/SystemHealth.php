<?php

namespace App\Domain\Admin;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

/** État des services : base, cache, file d'attente, fournisseur blockchain. */
final class SystemHealth
{
    /** @return array{status: string, checks: array<string, array<string, mixed>>} */
    public function check(): array
    {
        $checks = [
            'database' => $this->probe(fn () => DB::select('select 1')),
            'cache' => $this->probe(function () {
                $key = 'kassa-health-'.Str::random(8);
                Cache::put($key, 'ok', 10);
                $ok = Cache::pull($key) === 'ok';
                if (! $ok) {
                    throw new \RuntimeException('lecture du cache incohérente');
                }
            }),
            'queue' => $this->queue(),
            'blockchain' => $this->blockchain(),
        ];

        $critical = ['database', 'cache'];
        $status = 'ok';
        foreach ($checks as $name => $check) {
            if ($check['status'] === 'down' && in_array($name, $critical, true)) {
                $status = 'down';
            } elseif ($check['status'] !== 'ok' && $status === 'ok') {
                $status = 'degraded';
            }
        }

        return ['status' => $status, 'checks' => $checks];
    }

    private function probe(callable $fn): array
    {
        try {
            $start = microtime(true);
            $fn();

            return ['status' => 'ok', 'latency_ms' => (int) round((microtime(true) - $start) * 1000)];
        } catch (Throwable $e) {
            return ['status' => 'down', 'error' => class_basename($e)];
        }
    }

    private function queue(): array
    {
        try {
            $failed = DB::table('failed_jobs')->where('failed_at', '>=', now()->subDay())->count();

            return ['status' => $failed > 0 ? 'degraded' : 'ok', 'connection' => config('queue.default'), 'failed_last_24h' => $failed];
        } catch (Throwable $e) {
            return ['status' => 'unknown', 'connection' => config('queue.default')];
        }
    }

    /** Le module blockchain expose sa santé via son fournisseur ; à défaut, l'état est « inconnu ». */
    private function blockchain(): array
    {
        $provider = (string) config('kassa.tron.provider');
        $base = ['provider' => $provider, 'network' => config('kassa.tron.network')];

        if ($provider === 'null' || ($provider !== 'simulated' && ! config('kassa.tron.usdt_contract'))) {
            return $base + ['status' => 'not_configured', 'message' => 'Surveillance blockchain non configurée : aucun paiement ne peut être confirmé.'];
        }

        foreach (['App\\Domain\\Blockchain\\Contracts\\TronProvider', 'App\\Domain\\Blockchain\\TronProvider'] as $contract) {
            if (interface_exists($contract) && app()->bound($contract)) {
                try {
                    $health = app($contract)->health();
                    $data = method_exists($health, 'toArray') ? $health->toArray() : (is_object($health) ? get_object_vars($health) : (array) $health);
                    $healthy = $data['healthy'] ?? $data['ok'] ?? (($data['status'] ?? null) === 'ok');

                    return $base + ['status' => $healthy ? 'ok' : 'degraded', 'details' => $data];
                } catch (Throwable $e) {
                    return $base + ['status' => 'down', 'error' => class_basename($e)];
                }
            }
        }

        return $base + ['status' => 'unknown'];
    }
}
