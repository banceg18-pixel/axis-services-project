@extends('layouts.app')
@section('title', 'Paramètres')

@php
    $tabs = [
        'company'  => 'Entreprise',
        'terms'    => 'Conditions PDF',
        'brand'    => 'Marque et signature',
        'emails'   => 'E-mails',
        'bank'     => 'Coordonnées bancaires',
        'shipping' => 'Livraison',
    ];
    $sizes = ['petit' => 'Petit', 'moyen' => 'Moyen', 'grand' => 'Grand', 'tres_grand' => 'Très grand'];
    $termFields = [
        'pdf_footer_text'      => 'Pied de page',
        'pdf_payment_terms'    => 'Conditions de paiement',
        'pdf_delivery_time'    => 'Délai de livraison',
        'pdf_ownership_clause' => 'Réserve de propriété',
    ];
    $emailTemplates = [
        'email_quote'         => ['Envoi du devis', 'Message reçu par le client avec son devis.', 3],
        'email_payment'       => ['Paiement', 'Instructions de virement envoyées au client.', 3],
        'email_client_accept' => ['Confirmation au client', 'Envoyé quand le client accepte son devis.', 3],
    ];
@endphp

@section('content')
<form method="POST" enctype="multipart/form-data"
      x-data="{ tab: location.hash.slice(1) || 'company' }" :action="'{{ route('settings.update') }}#' + tab"
      @invalid.capture="tab = $event.target.closest('[data-tab]').dataset.tab">
    @csrf

    <x-list-banner title="Paramètres">
        <span class="text-sm text-white/85">Société active : {{ $company->profile_name }}</span>
    </x-list-banner>

    <x-config-tabs :tabs="$tabs" />

    <div data-tab="company" x-show="tab === 'company'">
        <x-config-section title="Informations entreprise" description="Ces informations apparaissent sur les devis et les e-mails.">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <x-field label="Nom de l'entreprise *" name="company_name" :value="$company->company_name" required />
                <x-field label="Email" name="company_email" type="email" :value="$company->company_email" />
                <x-field label="Téléphone" name="company_phone" :value="$company->company_phone" />
                <x-field label="Adresse" name="company_address" :value="$company->company_address" />
                <x-field label="SIRET" name="company_siret" :value="$company->company_siret" />
                <x-field label="N° de TVA intracommunautaire" name="company_vat" :value="$company->company_vat" />
            </div>
        </x-config-section>
    </div>

    <div data-tab="terms" x-show="tab === 'terms'" x-cloak>
        <x-config-section title="Conditions commerciales" description="Textes imprimés sur le PDF, en français et en allemand.">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                @foreach ($termFields as $field => $label)
                    <x-field :label="$label.' (FR)'" :name="$field" :value="$company->$field" />
                    <x-field :label="$label.' (DE)'" :name="$field.'_de'" :value="$company->{$field.'_de'}" />
                @endforeach
            </div>
        </x-config-section>
    </div>

    <div data-tab="brand" x-show="tab === 'brand'" x-cloak>
        <x-config-section title="Logo" description="PNG, JPG ou WEBP, 5 Mo maximum.">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label for="logo" class="field-label">Fichier du logo</label>
                    @if ($company->logoUrl())
                        <img src="{{ $company->logoUrl() }}" alt="Logo actuel" class="mb-2 h-12 object-contain">
                        <label class="mb-2 flex items-center gap-2 text-xs text-gray-600"><input type="checkbox" name="remove_logo" value="1"> Supprimer le logo</label>
                    @endif
                    <input id="logo" type="file" name="logo" accept="image/*" class="block w-full text-sm file:mr-3 file:h-9 file:rounded-md file:border file:border-gray-200 file:bg-white file:px-3 file:text-sm file:font-bold">
                </div>
                <div>
                    <label class="field-label">Taille du logo dans le PDF</label>
                    <select name="logo_pdf_size">
                        @foreach ($sizes as $key => $label)
                            <option value="{{ $key }}" @selected($company->logo_pdf_size === $key)>{{ $label }}</option>
                        @endforeach
                    </select>
                </div>
            </div>
        </x-config-section>
        <x-config-section title="Couleur et TVA" description="La couleur principale habille le PDF et l'espace client.">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label for="brand_color_primary" class="field-label">Couleur principale</label>
                    <input id="brand_color_primary" type="color" name="brand_color_primary" value="{{ $company->brand_color_primary }}" class="h-9 w-16 cursor-pointer rounded-md border border-gray-200 bg-white p-0.5">
                </div>
                <x-field label="Taux de TVA (%)" name="tax_rate" type="number" min="0" max="100" step="0.01" :value="$company->tax_rate" />
            </div>
        </x-config-section>
        <x-config-section title="Signature" description="Signataire imprimé en bas du PDF.">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                <x-field label="Nom du signataire" name="signature_name" :value="$company->signature_name" />
                <x-field label="Titre ou poste" name="signature_title" :value="$company->signature_title" />
            </div>
        </x-config-section>
        <input type="hidden" name="brand_color_secondary" value="{{ $company->brand_color_secondary }}">
        <input type="hidden" name="invoice_prefix" value="{{ $company->invoice_prefix }}">
        <input type="hidden" name="quote_validity_days" value="{{ $company->quote_validity_days }}">
    </div>

    <div data-tab="emails" x-show="tab === 'emails'" x-cloak>
        @foreach ($emailTemplates as $field => [$title, $description, $rows])
            <x-config-section :title="$title" :description="$description">
                <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <x-field label="Objet (FR)" :name="$field.'_subject'" :value="$company->{$field.'_subject'}" />
                    <x-field label="Objet (DE)" :name="$field.'_subject_de'" :value="$company->{$field.'_subject_de'}" />
                    <x-field label="Message (FR)" :name="$field.'_body'" :value="$company->{$field.'_body'}" textarea :rows="$rows" />
                    <x-field label="Message (DE)" :name="$field.'_body_de'" :value="$company->{$field.'_body_de'}" textarea :rows="$rows" />
                </div>
            </x-config-section>
        @endforeach
        <x-config-section title="Notification interne" description="Envoyée à l'administrateur quand un devis est accepté.">
            <div class="space-y-4">
                <x-field label="Objet" name="email_admin_accept_subject" :value="$company->email_admin_accept_subject" />
                <x-field label="Message" name="email_admin_accept_body" :value="$company->email_admin_accept_body" textarea rows="3" />
            </div>
        </x-config-section>
    </div>

    <div data-tab="bank" x-show="tab === 'bank'" x-cloak>
        <x-config-section title="Coordonnées bancaires" description="Transmises au client avec les instructions de virement.">
            <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
                <x-field label="Titulaire du compte" name="rib_titulaire" :value="$company->rib_titulaire" />
                <x-field label="IBAN" name="rib_iban" :value="$company->rib_iban" />
                <x-field label="BIC / SWIFT" name="rib_bic" :value="$company->rib_bic" />
            </div>
        </x-config-section>
    </div>

    <div data-tab="shipping" x-show="tab === 'shipping'" x-cloak>
        <x-config-section title="Tarifs de livraison" description="Suggérés à la création d'un devis, selon le montant et la langue.">
            <div class="list-scroll">
                <table class="list-table">
                    <thead>
                        <tr><th>Tranche</th><th>Jusqu'à (€)</th><th>Tarif France (€)</th><th>Tarif Allemagne (€)</th></tr>
                    </thead>
                    <tbody>
                        @for ($i = 1; $i <= 4; $i++)
                            <tr>
                                <td class="whitespace-nowrap font-bold">Tranche {{ $i }}</td>
                                <td>
                                    @if ($i < 4)
                                        <input type="number" name="shipping_br_{{ $i }}_max" step="0.01" value="{{ $company->{'shipping_br_'.$i.'_max'} }}" aria-label="Plafond tranche {{ $i }}" class="w-28">
                                    @else
                                        Au-delà
                                    @endif
                                </td>
                                <td><input type="number" name="shipping_br_{{ $i }}_fr" step="0.01" value="{{ $company->{'shipping_br_'.$i.'_fr'} }}" aria-label="Tarif France tranche {{ $i }}" class="w-28"></td>
                                <td><input type="number" name="shipping_br_{{ $i }}_de" step="0.01" value="{{ $company->{'shipping_br_'.$i.'_de'} }}" aria-label="Tarif Allemagne tranche {{ $i }}" class="w-28"></td>
                            </tr>
                        @endfor
                    </tbody>
                </table>
            </div>
        </x-config-section>
    </div>

    <div class="flex justify-end">
        <button type="submit" class="btn btn-primary">Enregistrer les paramètres</button>
    </div>
</form>
@endsection
