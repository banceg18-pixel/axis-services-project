<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Quote;
use App\Services\QuoteStats;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request, QuoteStats $stats)
    {
        $filters = [
            'stats_period' => $this->allowed($request, 'stats_period', ['all', '30d', '90d', '12m'], 'all'),
            'stats_source' => $this->allowed($request, 'stats_source', ['all', 'cart', 'quote_request', 'manual'], 'all'),
            'chart_period' => $this->allowed($request, 'chart_period', ['7d', '30d', '90d', '12m'], '90d'),
        ];

        Quote::expireOverdue();

        $revenue      = Quote::where('status', 'accepted')->sum('total_amount');
        $revenueMonth = $stats->metrics(now()->startOfMonth(), now()->addSecond())['gains'];

        $acceptedN  = Quote::where('status', 'accepted')->count();
        $sentTotal  = Quote::whereIn('status', Quote::SENT_STATUSES)->count();
        $conversion = $sentTotal > 0 ? round($acceptedN / $sentTotal * 100, 1) : 0.0;

        $recentQuotes = Quote::with('client')->latest()->take(5)->get();

        $since = match ($filters['stats_period']) {
            '30d'   => now()->subDays(30),
            '90d'   => now()->subDays(90),
            '12m'   => now()->subMonths(12),
            default => null,
        };

        return inertia('dashboard', [
            'filters'         => $filters,
            'revenue'         => (float) $revenue,
            'revenueMonth'    => (float) $revenueMonth,
            'conversion'      => $conversion,
            'totalClients'    => Client::count(),
            'statusBreakdown' => fn () => $stats->statusBreakdown($since, $filters['stats_source']),
            'series'          => fn () => $stats->series($filters['chart_period']),
            'recentQuotes'    => $recentQuotes->map(fn ($q) => [
                'id'           => $q->id,
                'quote_number' => $q->quote_number,
                'status'       => $q->status,
                'total_amount' => (float) $q->total_amount,
                'client'       => $q->client ? ['name' => $q->client->name] : null,
            ]),
        ]);
    }

    private function allowed(Request $request, string $key, array $values, string $default): string
    {
        $value = $request->string($key)->toString();

        return in_array($value, $values, true) ? $value : $default;
    }
}
