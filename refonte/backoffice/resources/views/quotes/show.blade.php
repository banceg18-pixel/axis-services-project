@extends('layouts.app')
@section('title', 'Devis '.$quote->quote_number)

@php([$srcEmoji, $srcLabel, $srcClass] = $quote->sourceBadge())
@section('content')
<div x-data="paymentModal()">
    <x-list-banner :title="'Devis '.$quote->quote_number">
        <a href="{{ route('quotes.pdf.preview', $quote) }}" target="_blank" data-form-modal="Aperçu du devis {{ $quote->quote_number }}" data-modal-pdf="{{ route('quotes.pdf', $quote) }}" class="banner-btn">Aperçu PDF</a>
        <a href="{{ route('quotes.pdf', $quote) }}" class="banner-btn">Télécharger PDF</a>
        <form action="{{ route('quotes.send', $quote) }}" method="POST">
            @csrf
            <button type="submit" onclick="return confirm('Envoyer ce devis par email au client ?')" class="banner-btn">Envoyer par e-mail</button>
        </form>
        @if(in_array($quote->status, ['sent','accepted']))
            <button type="button" @click="sendPaymentModal({{ $quote->id }})" class="banner-btn">Envoyer le RIB</button>
        @endif
    </x-list-banner>

    @php([$statusLabel, $statusClass] = $quote->statusBadge())
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {{-- Colonne principale --}}
        <div class="lg:col-span-2 list-card !mb-0 min-w-0">
            <div class="mb-6">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="rounded-full px-2 py-0.5 text-xs font-medium {{ $statusClass }}">{{ $statusLabel }}</span>
                    <span class="rounded-full border px-2 py-0.5 text-xs font-medium {{ $srcClass }}">{{ $srcLabel }}</span>
                    <span class="text-xs text-gray-500">Créé le {{ $quote->created_at->format('d/m/Y à H:i') }}</span>
                </div>
                @if($quote->wc_order_id)
                    <div class="mt-2 text-xs text-gray-500 font-mono">
                        Commande WooCommerce d'origine :
                        <span class="font-semibold text-gray-700">#{{ $quote->wc_order_id }}</span>
                        @if($quote->wc_status)
                            <span class="ml-1">· statut Woo : <span class="font-semibold">{{ $quote->wc_status }}</span></span>
                        @endif
                    </div>
                @endif
            </div>

            {{-- Client --}}
            <div class="mb-6 pb-6 border-b">
                <h2 class="text-sm font-medium text-gray-500 uppercase mb-2">Client</h2>
                <div class="flex items-center gap-2 flex-wrap">
                    <p class="text-lg font-semibold">{{ $quote->client?->name }}</p>
                    @if($quote->client)
                        @include('partials.client-type-badge', ['client' => $quote->client, 'size' => 'lg'])
                    @endif
                </div>
                <p class="text-sm text-gray-600">{{ $quote->client?->email }}</p>
                @if($quote->client?->phone)
                    <p class="text-sm text-gray-600">{{ $quote->client->phone }}</p>
                @endif
            </div>

            {{-- Produits --}}
            <div class="mb-6">
                <h2 class="text-sm font-medium text-gray-500 uppercase mb-3">Produits</h2>
                <div class="list-scroll">
                <table class="w-full">
                    <thead class="border-b">
                        <tr class="text-left text-xs text-gray-500 uppercase">
                            <th class="pb-2 w-10 max-sm:hidden"></th>
                            <th class="pb-2">Produit</th>
                            <th class="pb-2 text-center">Qté</th>
                            <th class="pb-2 text-right max-sm:hidden">Prix U.</th>
                            <th class="pb-2 text-right">Total</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y">
                        @foreach($quote->items as $item)
                            <tr>
                                <td class="py-2 pr-2 max-sm:hidden">
                                    @if($item->image_url || $item->image_path)
                                        <img src="{{ $item->image_url ?: asset('storage/'.$item->image_path) }}"
                                             class="h-10 w-10 object-cover rounded border bg-white" onerror="this.style.visibility='hidden'">
                                    @else
                                        <div class="h-10 w-10 rounded border border-gray-200 bg-gray-100"></div>
                                    @endif
                                </td>
                                <td class="py-2"><div class="font-medium text-gray-900">{{ $item->product_name }}</div></td>
                                <td class="py-2 text-center">{{ (int) $item->quantity }}</td>
                                <td class="py-2 text-right max-sm:hidden">{{ format_price($item->unit_price) }} €</td>
                                <td class="py-2 text-right font-semibold">{{ format_price($item->line_total) }} €</td>
                            </tr>
                        @endforeach
                    </tbody>
                    <tfoot class="border-t-2 border-gray-300">
                        @if($totals['discount'] > 0)
                            <tr><td colspan="4" class="pt-2 text-right text-sm text-amber-600">Remise ({{ rtrim(rtrim(number_format($quote->discount_percent,2,',',' '),'0'),',') }}%) :</td><td class="pt-2 text-right text-sm text-amber-600">−{{ format_price($totals['discount']) }} €</td></tr>
                        @endif
                        @if($totals['shipping'] > 0)
                            <tr><td colspan="4" class="text-right text-sm text-gray-500">Livraison :</td><td class="text-right text-sm text-gray-700">{{ format_price($totals['shipping']) }} €</td></tr>
                        @endif
                        @if($totals['taxRate'] > 0)
                            <tr><td colspan="4" class="text-right text-sm text-indigo-500">TVA ({{ rtrim(rtrim(number_format($totals['taxRate'],2,',',' '),'0'),',') }}%) :</td><td class="text-right text-sm text-indigo-500">+{{ format_price($totals['tax']) }} €</td></tr>
                        @endif
                        <tr>
                            <td colspan="3" class="pt-2 text-right font-bold">{{ $totals['taxRate'] > 0 ? 'TOTAL TTC :' : 'TOTAL HT :' }}</td>
                            <td class="pt-2"></td>
                            <td class="pt-2 text-right text-xl font-bold text-indigo-600">{{ format_price($totals['total']) }} €</td>
                        </tr>
                    </tfoot>
                </table>
                </div>
            </div>

            @if($quote->notes)
                <div class="text-sm text-gray-600"><span class="font-medium text-gray-500 uppercase text-xs">Notes</span><p class="mt-1">{{ $quote->notes }}</p></div>
            @endif
        </div>

        {{-- Colonne latérale --}}
        <div class="space-y-4">
            <div class="list-card !mb-0">
                <h3 class="text-sm font-medium text-gray-500 uppercase mb-3">Informations</h3>
                <dl class="space-y-2 text-sm">
                    <div><dt class="text-gray-500">Numéro</dt><dd class="font-medium">{{ $quote->quote_number }}</dd></div>
                    <div><dt class="text-gray-500">Validité</dt><dd class="font-medium">{{ $quote->valid_until?->format('d/m/Y') }}</dd></div>
                    <div class="pt-2 border-t border-gray-100">
                        <dt class="text-gray-500 mb-1.5">Langue du devis</dt>
                        <dd>
                            <form action="{{ route('quotes.language', $quote) }}" method="POST" class="flex gap-2">
                                @csrf @method('PATCH')
                                <button type="submit" name="language" value="fr" class="choice flex-1 justify-center {{ $quote->language === 'fr' ? 'choice-on' : '' }}">Français</button>
                                <button type="submit" name="language" value="de" class="choice flex-1 justify-center {{ $quote->language === 'de' ? 'choice-on' : '' }}">Deutsch</button>
                            </form>
                            <p class="field-hint">Change la langue du PDF et de l'e-mail envoyé.</p>
                        </dd>
                    </div>
                </dl>
            </div>

            <div class="list-card !mb-0">
                <h3 class="text-sm font-medium text-gray-500 uppercase mb-3">Lien client</h3>
                <div class="rounded-md bg-[#f1f3f6] p-3 text-xs break-all">{{ $quote->publicUrl() }}</div>
                <div x-data="{ copied: false }">
                    <button type="button" class="mt-2 text-xs font-bold text-indigo-600 hover:underline"
                            @click="navigator.clipboard.writeText(@js($quote->publicUrl())).then(() => { copied = true; setTimeout(() => copied = false, 2000) })"
                            x-text="copied ? 'Lien copié' : 'Copier le lien'"></button>
                </div>
            </div>
        </div>
    </div>

    {{-- Modale de paiement --}}
    <div x-show="showModal" x-cloak class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div class="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-4">
            <h3 class="mb-1 text-sm font-black text-gray-900">Envoyer le RIB</h3>
            <p class="mb-3 text-sm text-gray-600">Précisez la part du montant total à payer par virement.</p>
            <label for="selected_percent" class="field-label">Pourcentage à payer (%)</label>
            <input id="selected_percent" type="number" min="1" max="100" step="1" x-model.number="selectedPercent" class="w-full">
            <div class="mt-4 flex justify-end gap-2">
                <button type="button" @click="showModal = false" class="btn btn-secondary">Annuler</button>
                <button type="button" @click="confirmPayment()" :disabled="sending" class="btn btn-primary">
                    <span x-show="!sending">Envoyer</span><span x-show="sending">Envoi…</span>
                </button>
            </div>
        </div>
    </div>
</div>

@push('head')
<script>
function paymentModal() {
    return {
        showModal: false,
        selectedPercent: {{ $quote->payment_percent ?? 100 }},
        sending: false,
        sendPaymentModal() { this.showModal = true; },
        confirmPayment() {
            if (!confirm('Envoyer les instructions de virement (RIB) à {{ $quote->client?->email }} ?')) return;
            this.sending = true;
            const form = document.createElement('form');
            form.method = 'POST';
            form.action = '{{ route('quotes.confirm-payment', $quote) }}';
            form.innerHTML = '<input type="hidden" name="_token" value="{{ csrf_token() }}">'
                + '<input type="hidden" name="payment_percent" value="' + this.selectedPercent + '">';
            document.body.appendChild(form);
            form.submit();
        }
    };
}
</script>
@endpush
@endsection
