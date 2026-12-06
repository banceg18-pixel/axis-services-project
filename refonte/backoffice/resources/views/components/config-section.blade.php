{{-- Bloc de configuration : intitulé à gauche, contenu à droite. --}}
@props(['title', 'description' => null])
<section {{ $attributes->merge(['class' => 'list-card grid grid-cols-1 gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]']) }}>
    <div>
        <h2 class="text-sm font-black text-gray-900">{{ $title }}</h2>
        @if ($description)
            <p class="field-hint">{{ $description }}</p>
        @endif
    </div>
    <div>{{ $slot }}</div>
</section>
