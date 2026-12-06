{{-- Menu d'actions secondaires d'une ligne, positionné sur l'écran pour ne pas être coupé par le tableau. --}}
@props(['label' => 'Plus d\'actions'])
<span x-data="{ open: false, top: 0, right: 0 }" class="inline-block" @click.outside="open = false"
      @keydown.escape.window="open = false" @scroll.window="open = false">
    <button type="button" aria-label="{{ $label }}" title="{{ $label }}" aria-haspopup="menu" :aria-expanded="open" class="row-action row-action-ghost"
            @click="const r = $el.getBoundingClientRect(); top = Math.min(r.bottom + 4, innerHeight - 140); right = innerWidth - r.right; open = !open">
        <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1.75"/><circle cx="12" cy="12" r="1.75"/><circle cx="12" cy="19" r="1.75"/></svg>
    </button>
    <div x-show="open" x-cloak role="menu" @click="open = false" class="fixed z-40 w-48 rounded-md border border-gray-200 bg-white p-1 text-left" :style="`top:${top}px;right:${right}px`">
        {{ $slot }}
    </div>
</span>
