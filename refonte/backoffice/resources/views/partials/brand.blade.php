@php($brandCompany = active_company())
<img src="{{ $brandCompany?->logoUrl() ?? asset('images/logo-simon-transit.png') }}" alt="{{ $brandCompany?->company_name ?? 'Simon Transit' }}" class="h-7 w-auto object-contain">
