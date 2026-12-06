@extends('layouts.app')
@section('title', $view === 'quotes' ? 'Devis' : 'Commandes')

@php
    $sortLink = function ($col, $label) use ($sort, $dir) {
        $params = array_merge(request()->query(), ['sort' => $col, 'dir' => ($sort === $col && $dir === 'asc') ? 'desc' : 'asc']);
        $arrow = $sort === $col ? ($dir === 'asc' ? '<span class="text-indigo-500">↑</span>' : '<span class="text-indigo-500">↓</span>') : '<span class="text-gray-300">↕</span>';
        return '<a href="'.route('quotes.index', $params).'" class="hover:text-indigo-600">'.$label.' '.$arrow.'</a>';
    };

    $activeFilters = collect([$status, $source, $ribSent])->filter(fn ($value) => $value !== '')->count();
    $listUrl = route('quotes.index', $view === 'quotes' ? ['view' => 'quotes'] : []);
@endphp

@section('content')
<div>
    <x-list-banner :title="$view === 'quotes' ? 'Devis' : 'Commandes'">
        <a href="{{ route('quotes.create') }}" data-form-modal="Nouveau devis" data-modal-size="lg" class="banner-btn">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            Nouveau devis
        </a>
        @include('partials.sync-widget', ['label' => 'Synchroniser WooCommerce', 'buttonClass' => 'banner-btn'])
    </x-list-banner>

    <x-list-search :action="$listUrl" :value="$search" placeholder="Rechercher : n° de devis, client ou email" :active="$activeFilters">
        <x-slot:hidden>
            @if ($view === 'quotes')
                <input type="hidden" name="view" value="quotes">
            @endif
            <input type="hidden" name="sort" value="{{ $sort }}">
            <input type="hidden" name="dir" value="{{ $dir }}">
        </x-slot:hidden>
        <x-slot:filters>
            @if ($view === 'quotes')
                <div>
                    <label class="field-label">Statut</label>
                    <select name="status">
                        <option value="">Tous les statuts</option>
                        <option value="draft" @selected($status==='draft')>Brouillon</option>
                        <option value="sent" @selected($status==='sent')>Envoyé</option>
                        <option value="accepted" @selected($status==='accepted')>Accepté</option>
                        <option value="rejected" @selected($status==='rejected')>Refusé</option>
                        <option value="expired" @selected($status==='expired')>Expiré</option>
                    </select>
                </div>
            @endif
            <div>
                <label class="field-label">Type</label>
                <select name="source">
                    <option value="">Tous les types</option>
                    <option value="quote_request" @selected($source==='quote_request')>Demande de devis</option>
                    <option value="cart" @selected($source==='cart')>Panier</option>
                    <option value="manual" @selected($source==='manual')>Manuel</option>
                </select>
            </div>
            <div>
                <label class="field-label">RIB</label>
                <select name="rib_sent">
                    <option value="">Tous</option>
                    <option value="yes" @selected($ribSent==='yes')>Envoyé</option>
                    <option value="no" @selected($ribSent==='no')>Non envoyé</option>
                </select>
            </div>
        </x-slot:filters>
    </x-list-search>

    <div class="list-card">
        <div class="list-scroll">
            <table class="list-table">
                <thead>
                    <tr>
                        <th>{!! $sortLink('quote_number', $view === 'quotes' ? 'Devis' : 'Commande') !!}</th>
                        <th>Client</th>
                        <th>{!! $sortLink('total_amount', 'Total') !!}</th>
                        <th>{!! $sortLink('status', 'Statut') !!}</th>
                        <th>{!! $sortLink('created_at', 'Date') !!}</th>
                        <th class="list-actions">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($quotes as $quote)
                        @php([$statusLabel, $statusClass] = $quote->statusBadge())
                        <tr>
                            <td class="whitespace-nowrap font-bold">{{ $quote->quote_number }}</td>
                            <td class="whitespace-nowrap">{{ $quote->client?->name }}</td>
                            <td class="whitespace-nowrap font-bold">{{ format_price($quote->total_amount) }} €</td>
                            <td class="whitespace-nowrap">
                                <span class="rounded-full px-2 py-0.5 text-xs font-medium {{ $statusClass }}">{{ $statusLabel }}</span>
                            </td>
                            <td class="whitespace-nowrap">{{ $quote->created_at->format('d/m/Y') }}</td>
                            <td class="list-actions">
                                <div class="inline-flex items-center gap-1.5">
                                    <x-view-action :href="route('quotes.show', $quote)" :label="'Voir '.$quote->quote_number" />
                                    <x-row-menu>
                                        <a href="{{ route('quotes.pdf.preview', $quote) }}" target="_blank" data-form-modal="Aperçu du devis {{ $quote->quote_number }}"
                                           data-modal-pdf="{{ route('quotes.pdf', $quote) }}" class="menu-item">Aperçu du PDF</a>
                                        <a href="{{ route('quotes.pdf', $quote) }}" class="menu-item">Télécharger le PDF</a>
                                        <form method="POST" action="{{ route('quotes.destroy', $quote) }}"
                                              onsubmit="return confirm('Supprimer {{ $quote->quote_number }} ?')">
                                            @csrf @method('DELETE')
                                            <button type="submit" class="menu-item menu-item-danger">Supprimer</button>
                                        </form>
                                    </x-row-menu>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="6" class="py-10 text-center text-gray-500">{{ $view === 'quotes' ? 'Aucun devis.' : 'Aucune commande.' }}</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</div>
@endsection
