@extends('layouts.app')
@section('title', 'Clients')

@section('content')
<div>
    <x-list-banner title="Clients">
        <a href="{{ route('clients.create') }}" data-form-modal="Nouveau client" class="banner-btn">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            Nouveau client
        </a>
        @include('partials.sync-widget', ['label' => 'Synchroniser WooCommerce', 'buttonClass' => 'banner-btn'])
    </x-list-banner>

    <x-list-search :action="route('clients.index')" :value="$search" placeholder="Rechercher : nom ou email" :active="$type !== '' ? 1 : 0">
        <x-slot:filters>
            <div>
                <label class="mb-1 block text-xs font-bold text-gray-500">Type de client</label>
                <select name="type">
                    <option value="">Tous les types</option>
                    <option value="particulier" @selected($type==='particulier')>Particulier</option>
                    <option value="pro" @selected($type==='pro')>Professionnel</option>
                </select>
            </div>
        </x-slot:filters>
    </x-list-search>

    <div class="list-card">
        <div class="list-scroll">
            <table class="list-table">
                <thead>
                    <tr>
                        <th>Client</th>
                        <th>Téléphone</th>
                        <th>Type</th>
                        <th>Devis</th>
                        <th class="list-actions">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($clients as $client)
                        <tr>
                            <td class="whitespace-nowrap">
                                <div class="font-bold">{{ $client->name }}</div>
                                <div class="list-sub">{{ $client->email }}</div>
                            </td>
                            <td class="whitespace-nowrap">{{ $client->phone ?: '—' }}</td>
                            <td class="whitespace-nowrap">{{ $client->client_type === 'pro' ? 'Professionnel' : 'Particulier' }}</td>
                            <td>{{ $client->quotes_count }}</td>
                            <td class="list-actions">
                                <div class="inline-flex items-center gap-1.5">
                                    <x-view-action :href="route('clients.show', $client)" :label="'Voir le client '.$client->name" />
                                    <x-row-menu>
                                        <a href="{{ route('clients.edit', $client) }}" class="menu-item">Modifier</a>
                                        <form method="POST" action="{{ route('clients.destroy', $client) }}"
                                              onsubmit="return confirm('Supprimer ce client définitivement ?')">
                                            @csrf @method('DELETE')
                                            <button type="submit" class="menu-item menu-item-danger">Supprimer</button>
                                        </form>
                                    </x-row-menu>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="5" class="py-10 text-center text-gray-500">Aucun client.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</div>
@endsection
