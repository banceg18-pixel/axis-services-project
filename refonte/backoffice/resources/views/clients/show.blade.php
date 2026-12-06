@extends('layouts.app')
@section('title', $client->name)

@section('content')
<div>
    <x-list-banner :title="$client->name">
        <a href="{{ route('quotes.create', ['client_id' => $client->id]) }}" data-form-modal="Nouveau devis" data-modal-size="lg" class="banner-btn">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            Nouveau devis
        </a>
        <a href="{{ route('clients.edit', $client) }}" class="banner-btn">Modifier</a>
    </x-list-banner>

    <div class="list-card">
        <p class="font-bold">{{ $client->email }} @if($client->phone) · {{ $client->phone }} @endif</p>
        @if($client->address)
            <p class="list-sub mt-1">{{ $client->address }}</p>
        @endif
    </div>

    <div class="list-card">
        <h2 class="mb-3 font-bold">Historique des devis ({{ $client->quotes->count() }})</h2>
        <div class="list-scroll">
            <table class="list-table">
                <thead>
                    <tr>
                        <th>Devis</th>
                        <th>Date</th>
                        <th>Montant</th>
                        <th>Statut</th>
                        <th class="list-actions">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($client->quotes as $quote)
                        @php([$statusLabel, $statusClass] = $quote->statusBadge())
                        <tr>
                            <td class="whitespace-nowrap font-bold">{{ $quote->quote_number }}</td>
                            <td class="whitespace-nowrap">{{ $quote->created_at->format('d/m/Y') }}</td>
                            <td class="whitespace-nowrap font-bold">{{ format_price($quote->total_amount) }} €</td>
                            <td class="whitespace-nowrap"><span class="rounded-full px-2 py-0.5 text-xs font-medium {{ $statusClass }}">{{ $statusLabel }}</span></td>
                            <td class="list-actions"><x-view-action :href="route('quotes.show', $quote)" :label="'Voir le devis '.$quote->quote_number" /></td>
                        </tr>
                    @empty
                        <tr><td colspan="5" class="py-8 text-center text-gray-500">Aucun devis.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</div>
@endsection
