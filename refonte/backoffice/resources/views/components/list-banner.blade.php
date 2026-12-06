@props(['title'])
<div class="mb-4 rounded-lg bg-indigo-600 px-4 py-4 text-center text-white">
    <h1 class="text-lg font-black uppercase tracking-[0.18em]">{{ $title }}</h1>
    @if ($slot->isNotEmpty())
        <div class="mt-3 flex flex-wrap items-center justify-center gap-2">{{ $slot }}</div>
    @endif
</div>
