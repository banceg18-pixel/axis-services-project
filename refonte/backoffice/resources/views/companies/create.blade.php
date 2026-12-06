@extends('layouts.app')
@section('title', 'Nouveau profil')

@section('content')
<div>
    <x-list-banner title="Nouveau profil" />

    <form action="{{ route('companies.store') }}" method="POST" enctype="multipart/form-data">
        @include('companies._form', ['company' => null])
    </form>
</div>
@endsection
