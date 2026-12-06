<?php

namespace App\Services;

use App\Models\Client;
use App\Models\Quote;
use App\Models\QuoteItem;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;

/** Statistiques communes à l'accueil et à Pilotage. */
class QuoteStats
{
    /** Ordre fixe : la couleur d'un statut ne dépend jamais des filtres. */
    private const STATUSES = ['received', 'sent', 'accepted', 'draft', 'rejected', 'expired'];

    /** Une vente compte à sa date d'acceptation, ou à sa création pour les anciens devis. */
    private const SOLD_AT = 'COALESCE(accepted_at, created_at)';

    /** Nombre de devis par statut, créés depuis une date et pour une source donnée. */
    public function statusBreakdown(?CarbonInterface $since, string $source = 'all', ?CarbonInterface $until = null): array
    {
        $counts = Quote::query()
            ->when($since, fn ($q) => $q->where('created_at', '>=', $since))
            ->when($until, fn ($q) => $q->where('created_at', '<', $until))
            ->when($source !== 'all', fn ($q) => $q->where('source', $source))
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return array_map(
            fn (string $status) => ['status' => $status, 'count' => (int) ($counts[$status] ?? 0)],
            self::STATUSES,
        );
    }

    /** Activité découpée par jour, semaine ou mois selon la période. */
    public function series(string $period, string $source = 'all'): array
    {
        [$start, $step, $labelFormat] = match ($period) {
            '7d'    => [now()->subDays(6)->startOfDay(), '1 day', 'j M'],
            '30d'   => [now()->subDays(29)->startOfDay(), '1 day', 'j M'],
            'month' => [now()->startOfMonth(), '1 day', 'j M'],
            '12m'   => [now()->startOfMonth()->subMonths(11), '1 month', 'M Y'],
            'year'  => [now()->startOfYear(), '1 month', 'M Y'],
            'all'   => [$this->firstMonth(), '1 month', 'M Y'],
            default => [now()->subWeeks(12)->startOfWeek(CarbonInterface::MONDAY), '1 week', 'j M'],
        };

        $bucketOf = fn (CarbonInterface $date) => match ($step) {
            '1 day'   => $date->format('Y-m-d'),
            '1 month' => $date->format('Y-m'),
            default   => $date->copy()->startOfWeek(CarbonInterface::MONDAY)->format('Y-m-d'),
        };

        $buckets = [];
        foreach ($start->toPeriod(now(), $step) as $date) {
            $buckets[$bucketOf($date)] = [
                'label'   => $date->locale('fr')->translatedFormat($labelFormat),
                'revenue' => 0.0,
                'quoted'  => 0.0,
                'sales'   => 0,
                'quotes'  => 0,
            ];
        }

        $quotes = Quote::query()
            ->where(fn ($q) => $q->where('created_at', '>=', $start)->orWhere('accepted_at', '>=', $start))
            ->when($source !== 'all', fn ($q) => $q->where('source', $source))
            ->get(['status', 'total_amount', 'created_at', 'accepted_at']);

        foreach ($quotes as $quote) {
            $amount = (float) $quote->total_amount;

            $created = $bucketOf($quote->created_at);
            if (isset($buckets[$created])) {
                $buckets[$created]['quoted'] += $amount;
                $buckets[$created]['quotes']++;
            }

            if ($quote->status === 'accepted') {
                $sold = $bucketOf($quote->accepted_at ?? $quote->created_at);
                if (isset($buckets[$sold])) {
                    $buckets[$sold]['revenue'] += $amount;
                    $buckets[$sold]['sales']++;
                }
            }
        }

        return array_values($buckets);
    }

    /** Indicateurs d'une période ; $since null couvre tout l'historique. */
    public function metrics(?CarbonInterface $since, CarbonInterface $until, string $source = 'all'): array
    {
        $sold = $this->sold($since, $until, $source);
        $gains = (float) (clone $sold)->sum('total_amount');
        $sales = (clone $sold)->count();

        $created = Quote::query()
            ->when($since, fn ($q) => $q->where('created_at', '>=', $since))
            ->where('created_at', '<', $until)
            ->when($source !== 'all', fn ($q) => $q->where('source', $source));

        $sent = (clone $created)->whereIn('status', Quote::SENT_STATUSES)->count();
        $accepted = (clone $created)->where('status', 'accepted')->count();
        $pending = (clone $created)->where('status', 'sent');

        return [
            'gains'          => $gains,
            'sales'          => $sales,
            'average'        => $sales > 0 ? round($gains / $sales, 2) : 0.0,
            'conversion'     => $sent > 0 ? round($accepted / $sent * 100, 1) : 0.0,
            'orders'         => (clone $created)->where('source', '!=', 'manual')->count(),
            'quotes'         => (clone $created)->where('status', '!=', 'received')->count(),
            'pending'        => (clone $pending)->count(),
            'pending_amount' => (float) (clone $pending)->sum('total_amount'),
            'rejected'       => (clone $created)->where('status', 'rejected')->count(),
            'clients'        => Client::query()
                ->when($since, fn ($q) => $q->where('created_at', '>=', $since))
                ->where('created_at', '<', $until)
                ->count(),
        ];
    }

    /** Gains par origine, dans un ordre fixe. */
    public function gainsBySource(?CarbonInterface $since, CarbonInterface $until, string $source = 'all'): array
    {
        $totals = $this->sold($since, $until, $source)
            ->selectRaw('source, sum(total_amount) as total')
            ->groupBy('source')
            ->pluck('total', 'source');

        return array_map(fn (string $key) => ['source' => $key, 'total' => (float) ($totals[$key] ?? 0)], ['cart', 'quote_request', 'manual']);
    }

    public function topClients(?CarbonInterface $since, CarbonInterface $until, string $source = 'all', int $limit = 5): array
    {
        return $this->sold($since, $until, $source)
            ->with('client')
            ->whereNotNull('client_id')
            ->selectRaw('client_id, sum(total_amount) as total, count(*) as sales')
            ->groupBy('client_id')
            ->orderByDesc('total')
            ->limit($limit)
            ->get()
            ->map(fn (Quote $row) => [
                'id'    => $row->client_id,
                'name'  => $row->client?->name ?? 'Client supprimé',
                'sales' => (int) $row->sales,
                'total' => (float) $row->total,
            ])->all();
    }

    public function topProducts(?CarbonInterface $since, CarbonInterface $until, string $source = 'all', int $limit = 5): array
    {
        return QuoteItem::query()
            ->whereIn('quote_id', $this->sold($since, $until, $source)->select('id'))
            ->selectRaw('product_name, sum(quantity) as quantity, sum(line_total) as total')
            ->groupBy('product_name')
            ->orderByDesc('total')
            ->limit($limit)
            ->get()
            ->map(fn (QuoteItem $row) => [
                'name'     => $row->product_name,
                'quantity' => (float) $row->quantity,
                'total'    => (float) $row->total,
            ])->all();
    }

    private function sold(?CarbonInterface $since, CarbonInterface $until, string $source): Builder
    {
        return Quote::query()
            ->where('status', 'accepted')
            ->when($since, fn ($q) => $q->whereRaw(self::SOLD_AT.' >= ?', [$since->toDateTimeString()]))
            ->whereRaw(self::SOLD_AT.' < ?', [$until->toDateTimeString()])
            ->when($source !== 'all', fn ($q) => $q->where('source', $source));
    }

    private function firstMonth(): CarbonInterface
    {
        $first = Quote::min('created_at');

        return ($first ? now()->parse($first) : now())->startOfMonth();
    }
}
