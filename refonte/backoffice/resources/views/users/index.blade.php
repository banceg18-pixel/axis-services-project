@extends('layouts.app')
@section('title', 'Utilisateurs')

@section('content')
<div>
    <x-list-banner title="Utilisateurs">
        <a href="{{ route('users.create') }}" class="banner-btn">
            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            Nouvel utilisateur
        </a>
    </x-list-banner>

    <x-list-search :action="route('users.index')" :value="$search" placeholder="Rechercher : nom ou email" />

    <div class="list-card">
        <div class="list-scroll">
            <table class="list-table">
                <thead>
                    <tr>
                        <th>Utilisateur</th>
                        <th>Membre depuis</th>
                        <th class="list-actions">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($users as $user)
                        <tr>
                            <td class="whitespace-nowrap">
                                <div class="font-bold">
                                    {{ $user->name }}
                                    @if ($user->id === auth()->id())
                                        <span class="ml-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">Vous</span>
                                    @endif
                                </div>
                                <div class="list-sub">{{ $user->email }}</div>
                            </td>
                            <td class="whitespace-nowrap">{{ $user->created_at->format('d/m/Y') }}</td>
                            <td class="list-actions">
                                <x-view-action :href="route('users.edit', $user)" :label="'Voir l\'utilisateur '.$user->name" />
                            </td>
                        </tr>
                    @empty
                        <tr><td colspan="3" class="py-10 text-center text-gray-500">Aucun utilisateur.</td></tr>
                    @endforelse
                </tbody>
            </table>
        </div>
    </div>
</div>
@endsection
