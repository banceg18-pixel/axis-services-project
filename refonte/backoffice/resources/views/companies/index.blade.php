@extends('layouts.app')
@section('title', 'Société')

@section('content')
<div>
    <x-list-banner title="Société">
        <a href="{{ route('companies.create') }}" class="banner-btn">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            Nouveau profil
        </a>
    </x-list-banner>

    <div class="list-card">
        <div class="list-scroll">
            <table class="list-table">
                <thead>
                    <tr>
                        <th>Profil</th>
                        <th>Numérotation</th>
                        <th>TVA</th>
                        <th>Connexions</th>
                        <th>Données</th>
                        <th>État</th>
                        <th class="list-actions">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach ($companies as $company)
                        <tr>
                            <td>
                                <div class="font-bold">{{ $company->profile_name }}</div>
                                <div class="list-sub">{{ $company->company_email }}</div>
                            </td>
                            <td class="whitespace-nowrap">{{ $company->invoice_prefix }}-{{ now()->format('Y') }}-XX-0001</td>
                            <td class="whitespace-nowrap">{{ rtrim(rtrim(number_format($company->tax_rate, 2), '0'), '.') }} %</td>
                            <td class="whitespace-nowrap">
                                <span class="rounded-full px-2 py-0.5 text-xs font-medium {{ $company->hasSmtp() ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600' }}">SMTP</span>
                                <span class="rounded-full px-2 py-0.5 text-xs font-medium {{ $company->hasWoo() ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600' }}">WooCommerce</span>
                            </td>
                            <td class="whitespace-nowrap">{{ $company->quotes_count }} devis · {{ $company->clients_count }} clients</td>
                            <td class="whitespace-nowrap">
                                @if ($company->is_active)
                                    <span class="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">Active</span>
                                @else
                                    <form action="{{ route('companies.activate', $company) }}" method="POST">
                                        @csrf
                                        <button type="submit" class="font-bold text-indigo-600 hover:underline">Activer</button>
                                    </form>
                                @endif
                            </td>
                            <td class="list-actions">
                                <div class="inline-flex items-center gap-1.5">
                                    <x-view-action :href="route('companies.edit', $company)" :label="'Voir le profil '.$company->profile_name" />
                                    <x-row-menu>
                                        <form action="{{ route('companies.reset-data', $company) }}" method="POST"
                                              onsubmit="return confirm('Supprimer DÉFINITIVEMENT les devis et clients de ce profil ?')">
                                            @csrf @method('DELETE')
                                            <button type="submit" class="menu-item menu-item-danger">Réinitialiser les données</button>
                                        </form>
                                        <form action="{{ route('companies.destroy', $company) }}" method="POST"
                                              onsubmit="return confirm('Supprimer ce profil ?')">
                                            @csrf @method('DELETE')
                                            <button type="submit" class="menu-item menu-item-danger">Supprimer le profil</button>
                                        </form>
                                    </x-row-menu>
                                </div>
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    </div>

    <p class="field-hint text-center">
        Chaque profil regroupe le branding, le SMTP, WooCommerce et les paramètres de devis.
        Les mots de passe et secrets sont chiffrés en base de données.
    </p>
</div>
@endsection
