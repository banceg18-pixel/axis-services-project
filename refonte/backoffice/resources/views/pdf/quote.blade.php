@php
    use Illuminate\Support\Facades\Storage;
    use Illuminate\Support\Str;

    $primary = $company->brand_color_primary ?: '#1E3A8A';
    $de = $lang === 'de';
    $L = [
        'quote'      => $de ? 'ANGEBOT'             : 'DEVIS',
        'number'     => $de ? 'Nummer'              : 'Numéro',
        'date'       => $de ? 'Datum'               : 'Date',
        'valid'      => $de ? 'Gültig bis'          : 'Valable jusqu\'au',
        'from'       => $de ? 'Absender'            : 'Émetteur',
        'client'     => $de ? 'Kunde'               : 'Client',
        'product'    => $de ? 'Produkt'             : 'Désignation',
        'qty'        => $de ? 'Menge'               : 'Qté',
        'unit'       => $de ? 'Einzelpreis'         : 'Prix unitaire',
        'total'      => $de ? 'Summe'               : 'Total',
        'subtotal'   => $de ? 'Zwischensumme'       : 'Sous-total',
        'discount'   => $de ? 'Rabatt'              : 'Remise',
        'shipping'   => $de ? 'Versand'             : 'Livraison',
        'vat'        => $de ? 'MwSt.'               : 'TVA',
        'vat_number' => $de ? 'USt-IdNr.'           : 'N° TVA',
        'total_ht'   => $de ? 'Gesamt netto'        : 'Total HT',
        'total_ttc'  => $de ? 'Gesamt brutto'       : 'Total TTC',
        'terms'      => $de ? 'Bedingungen'         : 'Conditions',
        'payment'    => $de ? 'Zahlung'             : 'Paiement',
        'delivery'   => $de ? 'Lieferzeit'          : 'Délai de livraison',
        'ownership'  => $de ? 'Eigentumsvorbehalt'  : 'Réserve de propriété',
        'notes'      => $de ? 'Anmerkungen'         : 'Notes',
        'signature'  => $de ? 'Unterschrift'        : 'Signature',
        'page'       => $de ? 'Seite'               : 'Page',
    ];
    $footer    = $de ? $company->pdf_footer_text_de : $company->pdf_footer_text;
    $payTerms  = $quote->payment_terms ?: ($de ? $company->pdf_payment_terms_de : $company->pdf_payment_terms);
    $delivery  = $de ? $company->pdf_delivery_time_de : $company->pdf_delivery_time;
    $ownership = $de ? $company->pdf_ownership_clause_de : $company->pdf_ownership_clause;

    $logo = $company->logo_path && Storage::disk('public')->exists($company->logo_path)
        ? Storage::disk('public')->path($company->logo_path)
        : public_path('images/logo-simon-transit.png');
    $logoHeight = ['petit' => 26, 'moyen' => 34, 'grand' => 44, 'tres_grand' => 56][$company->logo_pdf_size] ?? 34;

    $imageOf = fn ($item) => $item->image_path && Storage::disk('public')->exists($item->image_path)
        ? Storage::disk('public')->path($item->image_path)
        : null;
    $hasImages = $quote->items->contains(fn ($item) => $imageOf($item) !== null);

    $legal = array_filter([
        $company->company_siret ? 'SIRET '.$company->company_siret : null,
        $company->company_vat ? $L['vat_number'].' '.$company->company_vat : null,
    ]);
    $contact = array_filter([$company->company_address, $company->company_phone, $company->company_email]);
@endphp
<!DOCTYPE html>
<html lang="{{ $lang }}">
<head>
    <meta charset="UTF-8">
    <style>
        @page { margin: 40px 44px 76px; }
        * { font-family: Helvetica, Arial, sans-serif; }
        body { margin: 0; color: #1f2430; font-size: 10.5px; line-height: 1.45; }
        table { width: 100%; border-collapse: collapse; }
        td, th { vertical-align: top; padding: 0; }
        .r { text-align: right; }
        .c { text-align: center; }
        .label { color: #6b7280; font-size: 8.5px; font-weight: bold; letter-spacing: .6px; text-transform: uppercase; }

        .title { color: {{ $primary }}; font-size: 28px; font-weight: bold; letter-spacing: 3px; line-height: 1; }
        .meta { margin-top: 8px; }
        .meta td { padding: 1px 0; font-size: 10px; }
        .meta td.k { color: #6b7280; padding-right: 10px; text-align: right; }
        .meta td.v { width: 92px; font-weight: bold; text-align: right; }
        .rule { height: 3px; margin: 16px 0 18px; background: {{ $primary }}; }

        .parties td.party { width: 50%; border: 1px solid #e5e7eb; padding: 10px 12px; }
        .parties td.gap { width: 14px; }
        .party-name { margin: 3px 0 2px; font-size: 11.5px; font-weight: bold; }

        .items { margin-top: 18px; }
        .items th { background: {{ $primary }}; color: #fff; padding: 7px 8px; font-size: 9px; font-weight: bold; text-align: left; }
        .items th.r { text-align: right; }
        .items th.c { text-align: center; }
        .items td { padding: 8px; border-bottom: 1px solid #e5e7eb; }
        .items tr.even td { background: #f5f6f8; }
        .items img { width: 38px; height: 38px; }
        .item-name { font-weight: bold; }
        .item-sub { margin-top: 2px; color: #6b7280; font-size: 8.5px; }

        .summary { margin-top: 14px; page-break-inside: avoid; }
        .summary td.left { width: 54%; padding-right: 24px; }
        .totals td { padding: 4px 8px; }
        .totals td.amount { text-align: right; white-space: nowrap; }
        .totals tr.grand td { background: {{ $primary }}; color: #fff; padding: 8px; font-size: 12.5px; font-weight: bold; }
        .term { margin-top: 3px; }
        .term strong { color: #374151; }

        .sign { margin-top: 22px; text-align: right; page-break-inside: avoid; }
        .sign-name { margin-top: 3px; font-weight: bold; }

        .footer { position: fixed; bottom: -48px; left: 0; right: 0; border-top: 1px solid #e5e7eb; padding-top: 7px; color: #6b7280; font-size: 8px; line-height: 1.4; }
        .footer td.page { width: 54px; text-align: right; white-space: nowrap; }
        .page-number:after { content: counter(page); }
    </style>
</head>
<body>
    <div class="footer">
        <table>
            <tr>
                <td>
                    @if ($footer)<div>{{ $footer }}</div>@endif
                    <div>{{ implode(' · ', array_merge([$company->company_name], $legal)) }}</div>
                </td>
                <td class="page">{{ $L['page'] }} <span class="page-number"></span></td>
            </tr>
        </table>
    </div>

    <table>
        <tr>
            <td><img src="{{ $logo }}" alt="{{ $company->company_name }}" style="height: {{ $logoHeight }}px;"></td>
            <td class="r" style="width: 44%;">
                <div class="title">{{ $L['quote'] }}</div>
                <table class="meta">
                    <tr><td class="k">{{ $L['number'] }}</td><td class="v">{{ $quote->quote_number }}</td></tr>
                    <tr><td class="k">{{ $L['date'] }}</td><td class="v">{{ $quote->created_at->format('d/m/Y') }}</td></tr>
                    @if ($quote->valid_until)
                        <tr><td class="k">{{ $L['valid'] }}</td><td class="v">{{ $quote->valid_until->format('d/m/Y') }}</td></tr>
                    @endif
                </table>
            </td>
        </tr>
    </table>

    <div class="rule"></div>

    <table class="parties">
        <tr>
            <td class="party">
                <div class="label">{{ $L['from'] }}</div>
                <div class="party-name">{{ $company->company_name }}</div>
                @foreach ($contact as $line)
                    <div>{{ $line }}</div>
                @endforeach
                @if ($legal)<div>{{ implode(' · ', $legal) }}</div>@endif
            </td>
            <td class="gap"></td>
            <td class="party">
                <div class="label">{{ $L['client'] }}</div>
                <div class="party-name">{{ $quote->client?->name }}</div>
                @foreach (array_filter([$quote->client?->address, $quote->client?->phone, $quote->client?->email]) as $line)
                    <div>{{ $line }}</div>
                @endforeach
            </td>
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr>
                @if ($hasImages)<th style="width: 40px;"></th>@endif
                <th>{{ $L['product'] }}</th>
                <th class="c" style="width: 40px;">{{ $L['qty'] }}</th>
                <th class="r" style="width: 82px;">{{ $L['unit'] }}</th>
                <th class="r" style="width: 82px;">{{ $L['total'] }}</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($quote->items as $item)
                <tr class="{{ $loop->even ? 'even' : '' }}">
                    @if ($hasImages)
                        <td>@if ($imageOf($item))<img src="{{ $imageOf($item) }}" alt="">@endif</td>
                    @endif
                    <td>
                        <div class="item-name">{{ $item->product_name }}</div>
                        @if ($item->description)
                            <div class="item-sub">{{ Str::limit(trim(strip_tags($item->description)), 160) }}</div>
                        @endif
                        @if ($item->sku)
                            <div class="item-sub">SKU {{ $item->sku }}</div>
                        @endif
                    </td>
                    <td class="c">{{ (float) $item->quantity == (int) $item->quantity ? (int) $item->quantity : $item->quantity }}</td>
                    <td class="r">{{ format_price($item->unit_price) }} €</td>
                    <td class="r"><strong>{{ format_price($item->line_total) }} €</strong></td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="summary">
        <tr>
            <td class="left">
                @if ($payTerms || $delivery || $ownership || $quote->notes)
                    <div class="label">{{ $L['terms'] }}</div>
                    @if ($payTerms)<div class="term"><strong>{{ $L['payment'] }} :</strong> {{ $payTerms }}</div>@endif
                    @if ($delivery)<div class="term"><strong>{{ $L['delivery'] }} :</strong> {{ $delivery }}</div>@endif
                    @if ($ownership)<div class="term"><strong>{{ $L['ownership'] }} :</strong> {{ $ownership }}</div>@endif
                    @if ($quote->notes)<div class="term"><strong>{{ $L['notes'] }} :</strong> {{ $quote->notes }}</div>@endif
                @endif
            </td>
            <td>
                <table class="totals">
                    <tr><td>{{ $L['subtotal'] }}</td><td class="amount">{{ format_price($subtotal) }} €</td></tr>
                    @if ($discount > 0)
                        <tr><td>{{ $L['discount'] }} ({{ rtrim(rtrim(number_format((float) $quote->discount_percent, 2), '0'), '.') }} %)</td><td class="amount">- {{ format_price($discount) }} €</td></tr>
                    @endif
                    @if ($shipping > 0)
                        <tr><td>{{ $L['shipping'] }}</td><td class="amount">{{ format_price($shipping) }} €</td></tr>
                    @endif
                    @if ($taxRate > 0)
                        <tr><td>{{ $L['vat'] }} ({{ rtrim(rtrim(number_format($taxRate, 2), '0'), '.') }} %)</td><td class="amount">{{ format_price($tax) }} €</td></tr>
                    @endif
                    <tr class="grand"><td>{{ $taxRate > 0 ? $L['total_ttc'] : $L['total_ht'] }}</td><td class="amount">{{ format_price($total) }} €</td></tr>
                </table>
            </td>
        </tr>
    </table>

    @if ($company->signature_name)
        <div class="sign">
            <div class="label">{{ $L['signature'] }}</div>
            <div class="sign-name">{{ $company->signature_name }}</div>
            @if ($company->signature_title)<div>{{ $company->signature_title }}</div>@endif
        </div>
    @endif
</body>
</html>
