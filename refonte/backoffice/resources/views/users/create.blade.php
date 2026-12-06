@extends('layouts.app')
@section('title', 'Nouvel utilisateur')

@section('content')
<div>
    <x-list-banner title="Nouvel utilisateur" />

    <form action="{{ route('users.store') }}" method="POST">
        @csrf
        @include('users._form')
    </form>
</div>
@endsection
