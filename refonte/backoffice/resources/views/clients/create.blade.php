@php($embed = request()->boolean('embed'))
@extends($embed ? 'layouts.embed' : 'layouts.app')
@section('title', 'Nouveau client')

@section('content')
<div>
    @unless ($embed)
        <x-list-banner title="Nouveau client" />
    @endunless

    <form action="{{ route('clients.store') }}" method="POST" class="{{ $embed ? 'bg-[#f5f6f8] p-4' : '' }}">
        @csrf
        @if ($embed)
            <input type="hidden" name="embed" value="1">
        @endif
        @include('clients._form')

        <div class="flex justify-end gap-2">
            @if ($embed)
                <button type="button" onclick="closeFormModal()" class="btn btn-secondary">Annuler</button>
            @else
                <a href="{{ route('clients.index') }}" class="btn btn-secondary">Annuler</a>
            @endif
            <button type="submit" class="btn btn-primary">Créer le client</button>
        </div>
    </form>
</div>
@endsection
