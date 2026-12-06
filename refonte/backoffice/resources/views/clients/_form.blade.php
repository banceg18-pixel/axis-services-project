{{-- Champs partagés création / édition client. $client peut être null. --}}
@php($client = $client ?? null)
<x-config-section title="Identité" description="Le nom repris sur les devis et les e-mails.">
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <x-field label="Prénom" name="first_name" :value="$client->first_name ?? ''" required autocomplete="off" />
        <x-field label="Nom" name="last_name" :value="$client->last_name ?? ''" required autocomplete="off" />
    </div>
</x-config-section>

<x-config-section title="Coordonnées" description="Utilisées pour envoyer le devis et pour la livraison.">
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <x-field label="E-mail" name="email" type="email" :value="$client->email ?? ''" required autocomplete="off" />
        <x-field label="Téléphone" name="phone" type="tel" :value="$client->phone ?? ''" autocomplete="off" />
        <x-field label="Adresse" name="address" class="sm:col-span-2" :value="$client->address ?? ''" autocomplete="off" />
    </div>
</x-config-section>

<x-config-section title="Type de client" description="Détermine la TVA appliquée sur les devis.">
    <div x-data="{ type: '{{ old('client_type', $client->client_type ?? 'particulier') }}' }" class="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <input type="hidden" name="client_type" :value="type">
        <button type="button" @click="type = 'particulier'" :class="type === 'particulier' ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'"
                class="rounded-md border p-3 text-left transition-colors">
            <span class="block text-sm font-bold text-gray-900">Particulier</span>
            <span class="block text-xs text-gray-500">Devis avec TVA</span>
        </button>
        <button type="button" @click="type = 'pro'" :class="type === 'pro' ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:bg-gray-50'"
                class="rounded-md border p-3 text-left transition-colors">
            <span class="block text-sm font-bold text-gray-900">Professionnel</span>
            <span class="block text-xs text-gray-500">Devis en HT, sans TVA</span>
        </button>
    </div>
</x-config-section>
