<?php

namespace App\Http\Controllers;

use App\Models\Quote;
use App\Services\QuoteStats;
use Illuminate\Http\Request;

class PilotageController extends Controller
{
    public function index(Request $request, QuoteStats $stats)
    {
        Quote::expireOverdue();

        $filters = [
            'period' => $this->allowed($request, 'period', ['month', '30d', '90d', '12m', 'year', 'all'], '30d'),
            'source' => $this->allowed($request, 'source', ['all', 'cart', 'quote_request', 'manual'], 'all'),
        ];
        ['period' => $period, 'source' => $source] = $filters;

        $now = now()->addSecond();
        $since = match ($period) {
            'month' => now()->startOfMonth(),
            '30d'   => now()->subDays(30),
            '90d'   => now()->subDays(90),
            '12m'   => now()->subMonths(12),
            'year'  => now()->startOfYear(),
            default => null,
        };
        // La comparaison porte sur la période de même durée juste avant.
        $previousStart = $since?->copy()->sub($since->diffAsCarbonInterval($now));

        return inertia('pilotage', [
            'filters'         => $filters,
            'metrics'         => $stats->metrics($since, $now, $source),
            'previous'        => $since ? $stats->metrics($previousStart, $since, $source) : null,
            'statusBreakdown' => $stats->statusBreakdown($since, $source),
            'series'          => $stats->series($period, $source),
            'gainsBySource'   => $stats->gainsBySource($since, $now, $source),
            'topClients'      => $stats->topClients($since, $now, $source),
            'topProducts'     => $stats->topProducts($since, $now, $source),
        ]);
    }

    private function allowed(Request $request, string $key, array $values, string $default): string
    {
        $value = $request->string($key)->toString();

        return in_array($value, $values, true) ? $value : $default;
    }
}
