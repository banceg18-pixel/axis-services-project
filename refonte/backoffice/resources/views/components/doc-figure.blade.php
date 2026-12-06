{{-- Capture annotée : chaque repère numéroté de l'image est expliqué dans la légende. --}}
@props(['image', 'alt', 'legend' => []])
<figure class="my-4">
    <a href="{{ asset('images/docs/'.$image.'.png') }}" target="_blank" title="Agrandir la capture" class="block overflow-hidden rounded-md border border-gray-200">
        <img src="{{ asset('images/docs/'.$image.'.png') }}" alt="{{ $alt }}" loading="lazy" class="w-full">
    </a>
    @if ($legend)
        <figcaption>
            <ol class="mt-2 grid grid-cols-1 gap-x-6 gap-y-1 text-sm text-gray-700 sm:grid-cols-2">
                @foreach ($legend as $text)
                    <li class="flex gap-2">
                        <span class="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">{{ $loop->iteration }}</span>
                        <span>{{ $text }}</span>
                    </li>
                @endforeach
            </ol>
        </figcaption>
    @endif
</figure>
