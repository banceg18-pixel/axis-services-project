@extends('layouts.app')
@section('title', $user->is(auth()->user()) ? 'Mon profil' : 'Modifier utilisateur')

@section('content')
<div>
    <x-list-banner :title="$user->is(auth()->user()) ? 'Mon profil' : $user->name" />

    <form action="{{ route('users.update', $user) }}" method="POST">
        @csrf @method('PUT')
        @include('users._form')
    </form>

    <form id="delete-user" action="{{ route('users.destroy', $user) }}" method="POST">
        @csrf @method('DELETE')
    </form>
</div>
@endsection
