<!DOCTYPE html>
<html lang="{{ $quote->language }}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Devis {{ $quote->quote_number }} — {{ $company->company_name }}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    @php($primary = $company->brand_color_primary ?: '#1E3A8A')
    <style>
        body { font-family: Lato, ui-sans-serif, system-ui, sans-serif; }
        .accent-text { color: {{ $primary }}; }
        .btn-accept { background: {{ $primary }}; }
        .banner { background: {{ $primary }}; }
    </style>
</head>
<body class="min-h-screen bg-[#f5f6f8] text-gray-900 antialiased">

<header class="mx-auto flex max-w-3xl items-center justify-center px-4 py-3">
    @if($company->logoUrl())
        <img src="{{ $company->logoUrl() }}" alt="{{ $company->company_name }}" class="h-8 w-auto object-contain">
    @else
        <span class="text-lg font-black">{{ $company->company_name }}</span>
    @endif
</header>

<main class="mx-auto max-w-3xl space-y-4 px-4 pb-8">
    <div class="banner rounded-lg px-4 py-4 text-center text-white">
        <h1 class="text-lg font-black uppercase tracking-[0.18em]">Devis {{ $quote->quote_number }}</h1>
    </div>

    <section class="rounded-lg border border-gray-200 bg-white p-4">
        <p class="text-sm text-gray-500">Bonjour,</p>
        <p class="text-lg font-black">{{ $quote->client?->name }}</p>
        <p class="mt-1 text-sm text-gray-600">{{ $company->company_name }} vous a préparé un devis personnalisé.</p>
        <dl class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div class="rounded-md bg-[#f1f3f6] p-3">
                <dt class="text-xs text-gray-500">Date</dt>
                <dd class="text-sm font-bold">{{ $quote->created_at->format('d/m/Y') }}</dd>
            </div>
            <div class="rounded-md p-3 {{ $quote->isExpired() ? 'bg-red-50' : 'bg-[#f1f3f6]' }}">
                <dt class="text-xs {{ $quote->isExpired() ? 'text-red-700' : 'text-gray-500' }}">Valable jusqu'au</dt>
                <dd class="text-sm font-bold {{ $quote->isExpired() ? 'text-red-700' : '' }}">{{ $quote->valid_until?->format('d/m/Y') }}</dd>
            </div>
            <div class="rounded-md bg-[#f1f3f6] p-3">
                <dt class="text-xs text-gray-500">Total</dt>
                <dd class="accent-text text-sm font-black">{{ format_price($totals['total']) }} €</dd>
            </div>
        </dl>
    </section>

    <section class="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <h2 class="border-b border-gray-200 px-4 py-3 text-sm font-black">Produits et services</h2>
        <div class="divide-y divide-gray-200">
            @foreach($quote->items as $item)
                <div class="flex items-center gap-3 px-4 py-3">
                    @if($item->image_url || $item->image_path)
                        <img src="{{ $item->image_url ?: asset('storage/'.$item->image_path) }}" alt="" class="h-12 w-12 flex-shrink-0 rounded-md border border-gray-200 object-cover" onerror="this.style.visibility='hidden'">
                    @endif
                    <div class="min-w-0 flex-1 text-sm font-bold">{{ $item->product_name }}</div>
                    <div class="flex-shrink-0 text-right">
                        <div class="text-sm font-bold">{{ format_price($item->line_total) }} €</div>
                        <div class="text-xs text-gray-500">{{ (int) $item->quantity }} × {{ format_price($item->unit_price) }} €</div>
                    </div>
                </div>
            @endforeach
        </div>
        <div class="border-t border-gray-200 bg-[#f1f3f6] px-4 py-3 text-sm">
            @if ($totals['discount'] > 0)
                <div class="flex justify-between"><span class="text-gray-600">Remise</span><span>−{{ format_price($totals['discount']) }} €</span></div>
            @endif
            @if ($totals['shipping'] > 0)
                <div class="flex justify-between"><span class="text-gray-600">Livraison</span><span>{{ format_price($totals['shipping']) }} €</span></div>
            @endif
            @if ($totals['taxRate'] > 0)
                <div class="flex justify-between"><span class="text-gray-600">TVA ({{ rtrim(rtrim(number_format($totals['taxRate'], 2, ',', ' '), '0'), ',') }} %)</span><span>{{ format_price($totals['tax']) }} €</span></div>
            @endif
            <div class="flex items-center justify-between">
                <span class="font-bold">{{ $totals['taxRate'] > 0 ? 'Total TTC' : 'Total HT' }}</span>
                <span class="accent-text text-lg font-black">{{ format_price($totals['total']) }} €</span>
            </div>
        </div>
    </section>

    {{-- Actions / états --}}
    @if($quote->status === 'accepted')
        <section class="rounded-lg border border-green-200 bg-green-50 p-4 text-center">
            <p class="font-black text-green-800">Devis accepté</p>
            <p class="mt-1 text-sm text-green-800">Merci ! {{ $company->company_name }} va vous recontacter pour la suite.</p>
        </section>
    @elseif($quote->status === 'rejected')
        <section class="rounded-lg border border-gray-200 bg-white p-4 text-center">
            <p class="font-black">Devis refusé</p>
        </section>
    @elseif($quote->isExpired())
        <section class="rounded-lg border border-amber-200 bg-amber-50 p-4 text-center">
            <p class="font-black text-amber-800">Ce devis a expiré</p>
            <p class="mt-1 text-sm text-amber-800">Contactez {{ $company->company_name }} pour obtenir un nouveau devis.</p>
        </section>
    @elseif($quote->awaitsClientResponse())
        <section class="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-4 sm:flex-row">
            <form action="{{ route('public.quote.accept', $quote->public_token) }}" method="POST" class="flex-1">
                @csrf
                <button type="submit" class="btn-accept h-10 w-full rounded-md text-sm font-bold text-white transition hover:brightness-110">Accepter le devis</button>
            </form>
            <form action="{{ route('public.quote.reject', $quote->public_token) }}" method="POST" class="flex-1" onsubmit="return confirm('Refuser ce devis ?')">
                @csrf
                <button type="submit" class="h-10 w-full rounded-md border border-gray-200 bg-white text-sm font-bold text-gray-700 transition hover:bg-gray-50">Refuser</button>
            </form>
        </section>
    @endif

    <footer class="py-4 text-center text-xs text-gray-500">
        <p class="font-bold text-gray-700">{{ $company->company_name }}</p>
        <p>{{ $company->company_address }}</p>
        <p>{{ $company->company_email }} · {{ $company->company_phone }}</p>
    </footer>
</main>
</body>
</html>
