{{-- Formulaire société partagé. $company nullable. --}}
@php($company = $company ?? null)
@csrf
@if($company) @method('PUT') @endif

<x-config-section title="Identité du profil" description="Nom interne, utilisé dans la liste des profils.">
    <x-field label="Nom du profil *" name="profile_name" :value="$company->profile_name ?? ''" required maxlength="255" />
</x-config-section>

<x-config-section title="Informations entreprise" description="Coordonnées affichées sur les devis.">
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <x-field class="md:col-span-2" label="Raison sociale *" name="company_name" :value="$company->company_name ?? ''" required maxlength="255" />
        <x-field label="Email" name="company_email" type="email" :value="$company->company_email ?? ''" maxlength="255" />
        <x-field label="Téléphone" name="company_phone" :value="$company->company_phone ?? ''" maxlength="30" />
        <x-field class="md:col-span-2" label="Adresse" name="company_address" :value="$company->company_address ?? ''" maxlength="500" />
        <x-field class="md:col-span-2" label="Email de notification" name="admin_email" type="email" :value="$company->admin_email ?? ''" maxlength="255" hint="Reçoit les notifications internes, par exemple les devis acceptés." />
    </div>
</x-config-section>

<x-config-section title="Marque et signature" description="Logo, couleurs et signataire des documents.">
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div class="md:col-span-2">
            <label for="logo" class="field-label">Logo</label>
            @if ($company?->logoUrl())
                <img src="{{ $company->logoUrl() }}" alt="Logo actuel" class="mb-2 h-12 object-contain">
                <label class="mb-2 flex items-center gap-2 text-xs text-gray-600"><input type="checkbox" name="remove_logo" value="1"> Supprimer le logo</label>
            @endif
            <input id="logo" type="file" name="logo" accept="image/*" class="block w-full text-sm file:mr-3 file:h-9 file:rounded-md file:border file:border-gray-200 file:bg-white file:px-3 file:text-sm file:font-bold">
        </div>
        <div>
            <label for="brand_color_primary" class="field-label">Couleur principale</label>
            <input id="brand_color_primary" type="color" name="brand_color_primary" value="{{ old('brand_color_primary', $company->brand_color_primary ?? '#1E3A8A') }}" class="h-9 w-16 cursor-pointer rounded-md border border-gray-200 bg-white p-0.5">
        </div>
        <div>
            <label for="brand_color_secondary" class="field-label">Couleur secondaire</label>
            <input id="brand_color_secondary" type="color" name="brand_color_secondary" value="{{ old('brand_color_secondary', $company->brand_color_secondary ?? '#3A5BB0') }}" class="h-9 w-16 cursor-pointer rounded-md border border-gray-200 bg-white p-0.5">
        </div>
        <x-field label="Signataire" name="signature_name" :value="$company->signature_name ?? ''" maxlength="255" />
        <x-field label="Titre ou poste" name="signature_title" :value="$company->signature_title ?? ''" maxlength="255" />
    </div>
</x-config-section>

<x-config-section title="Configuration des devis" description="Numérotation, devise et validité par défaut.">
    <div class="grid grid-cols-2 gap-4 md:grid-cols-4">
        <x-field label="Préfixe" name="invoice_prefix" :value="$company->invoice_prefix ?? 'DEV'" maxlength="10" />
        <x-field label="Devise" name="currency" :value="$company->currency ?? '€'" maxlength="5" />
        <x-field label="TVA (%)" name="tax_rate" type="number" min="0" max="100" step="0.01" :value="$company->tax_rate ?? 0" />
        <x-field label="Validité (jours)" name="quote_validity_days" type="number" min="1" max="365" :value="$company->quote_validity_days ?? 30" />
    </div>
</x-config-section>

<x-config-section title="Serveur d'envoi" description="Laissez vide pour utiliser la configuration de l'onglet Système.">
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <x-field class="md:col-span-2" label="Serveur SMTP" name="mail_host" :value="$company->mail_host ?? ''" maxlength="255" />
        <x-field label="Port" name="mail_port" type="number" min="1" max="65535" :value="$company->mail_port ?? ''" />
        <div>
            <label class="field-label">Chiffrement</label>
            <select name="mail_encryption">
                <option value="" @selected(($company->mail_encryption ?? '') === '')>Aucun</option>
                <option value="tls" @selected(($company->mail_encryption ?? '') === 'tls')>TLS</option>
                <option value="ssl" @selected(($company->mail_encryption ?? '') === 'ssl')>SSL</option>
            </select>
        </div>
        <x-field label="Identifiant" name="mail_username" :value="$company->mail_username ?? ''" maxlength="255" autocomplete="off" />
        <x-field label="Mot de passe" name="mail_password" type="password" maxlength="255" autocomplete="new-password" placeholder="••••••••" hint="Laissez vide pour conserver le mot de passe existant." />
        <x-field label="Adresse d'expédition" name="mail_from_address" type="email" :value="$company->mail_from_address ?? ''" maxlength="255" />
        <x-field label="Nom d'expédition" name="mail_from_name" :value="$company->mail_from_name ?? ''" maxlength="255" />
    </div>
    @if ($company)
        <div class="mt-4 border-t border-gray-200 pt-4" x-data="{ testing: false, result: null }">
            <button type="button" class="btn btn-secondary" :disabled="testing"
                    @click="testing = true; result = null; fetch('{{ route('companies.test-smtp', $company) }}', { method: 'POST', headers: { 'X-CSRF-TOKEN': '{{ csrf_token() }}', 'Accept': 'application/json' } }).then(r => r.json()).then(d => { testing = false; result = d; }).catch(() => { testing = false; result = { success: false, message: 'Erreur réseau.' }; })">
                <span x-text="testing ? 'Envoi…' : 'Tester l\'envoi'"></span>
            </button>
            <p x-show="result" :class="result && result.success ? 'text-green-700' : 'text-red-600'" class="mt-2 text-xs font-bold" x-text="result && result.message"></p>
        </div>
    @endif
</x-config-section>

<x-config-section title="WooCommerce" description="Laissez vide pour utiliser la configuration de l'onglet Système.">
    <div class="space-y-4">
        <x-field label="URL de la boutique" name="wc_store_url" type="url" :value="$company->wc_store_url ?? ''" maxlength="255" />
        <x-field label="Consumer Key" name="wc_consumer_key" :value="$company->wc_consumer_key ?? ''" maxlength="255" autocomplete="off" />
        <x-field label="Consumer Secret" name="wc_consumer_secret" type="password" maxlength="255" autocomplete="new-password" placeholder="••••••••" hint="Laissez vide pour conserver le secret existant." />
    </div>
    @if ($company)
        <div class="mt-4 border-t border-gray-200 pt-4" x-data="{ testing: false, result: null }">
            <button type="button" class="btn btn-secondary" :disabled="testing"
                    @click="testing = true; result = null; fetch('{{ route('companies.test-woocommerce', $company) }}', { method: 'POST', headers: { 'X-CSRF-TOKEN': '{{ csrf_token() }}', 'Accept': 'application/json' } }).then(r => r.json()).then(d => { testing = false; result = d; }).catch(() => { testing = false; result = { success: false, message: 'Erreur réseau.' }; })">
                <span x-text="testing ? 'Connexion…' : 'Tester la connexion'"></span>
            </button>
            <p x-show="result" :class="result && result.success ? 'text-green-700' : 'text-red-600'" class="mt-2 text-xs font-bold" x-text="result && result.message"></p>
        </div>
    @endif
</x-config-section>

<div class="flex justify-end gap-2">
    <a href="{{ route('companies.index') }}" class="btn btn-secondary">Annuler</a>
    <button type="submit" class="btn btn-primary">{{ $company ? 'Enregistrer les modifications' : 'Créer le profil' }}</button>
</div>
