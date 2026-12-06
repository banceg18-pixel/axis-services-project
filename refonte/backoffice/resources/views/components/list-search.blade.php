{{-- Recherche d'une liste + panneau « Filtres » facultatif. $active = nombre de filtres appliqués. --}}
@props(['action', 'value' => '', 'placeholder', 'active' => 0])
<form method="GET" action="{{ $action }}" x-data="{ filtersOpen: false }" class="list-card !p-3">
    {{ $hidden ?? '' }}
    <div class="flex gap-2">
        <div class="relative min-w-0 flex-1">
            <svg class="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
            <input type="text" name="search" value="{{ $value }}" placeholder="{{ $placeholder }}" aria-label="Rechercher" class="w-full pl-9">
        </div>
        @isset($filters)
            <button type="button" @click="filtersOpen = !filtersOpen" :aria-expanded="filtersOpen"
                    class="inline-flex h-[38px] flex-shrink-0 items-center gap-2 rounded-md border border-gray-200 bg-white px-3 text-sm font-bold text-gray-900 hover:bg-gray-50">
                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/></svg>
                Filtres
                @if ($active > 0)
                    <span class="flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-black text-white">{{ $active }}</span>
                @endif
            </button>
        @endisset
    </div>

    @isset($filters)
        <div x-show="filtersOpen" x-cloak class="mt-3 border-t border-gray-200 pt-3">
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{{ $filters }}</div>
            <div class="mt-3 flex justify-end gap-2">
                <a href="{{ $action }}" class="inline-flex h-8 items-center rounded-md border border-gray-200 px-3 text-sm font-bold text-gray-700 hover:bg-gray-50">Réinitialiser</a>
                <button type="submit" class="inline-flex h-8 items-center rounded-md bg-indigo-600 px-3 text-sm font-bold text-white hover:bg-indigo-700">Appliquer</button>
            </div>
        </div>
    @endisset
</form>
