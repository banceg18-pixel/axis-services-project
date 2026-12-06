@extends('layouts.app')
@section('title', 'Modifier la société')

@section('content')
<div>
    <x-list-banner :title="$company->profile_name" />

    <form action="{{ route('companies.update', $company) }}" method="POST" enctype="multipart/form-data">
        @include('companies._form', ['company' => $company])
    </form>
</div>
@endsection
