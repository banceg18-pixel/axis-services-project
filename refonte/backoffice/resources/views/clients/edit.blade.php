@extends('layouts.app')
@section('title', 'Éditer client')

@section('content')
<div>
    <x-list-banner :title="$client->name" />

    <form action="{{ route('clients.update', $client) }}" method="POST">
        @csrf @method('PUT')
        @include('clients._form')

        <div class="flex flex-wrap items-center justify-between gap-2">
            <button type="submit" form="delete-client" onclick="return confirm('Supprimer ce client ?')" class="btn btn-danger">Supprimer</button>
            <div class="flex gap-2">
                <a href="{{ route('clients.show', $client) }}" class="btn btn-secondary">Annuler</a>
                <button type="submit" class="btn btn-primary">Enregistrer</button>
            </div>
        </div>
    </form>

    <form id="delete-client" action="{{ route('clients.destroy', $client) }}" method="POST">
        @csrf @method('DELETE')
    </form>
</div>
@endsection
