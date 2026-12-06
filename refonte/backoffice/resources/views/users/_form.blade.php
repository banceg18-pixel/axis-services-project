{{-- Formulaire commun : création, modification d'un utilisateur et page Mon profil. --}}
@php
    $editing = isset($user);
    $ownProfile = $editing && $user->is(auth()->user());
@endphp

@if ($errors->any())
    <div class="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
        @foreach ($errors->all() as $error)
            <p>{{ $error }}</p>
        @endforeach
    </div>
@endif

<x-config-section title="Identité" description="Le nom affiché dans l'application et l'adresse de connexion.">
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <x-field label="Nom" name="name" :value="$user->name ?? null" required maxlength="255" autocomplete="name" />
        <x-field label="E-mail" name="email" type="email" :value="$user->email ?? null" required maxlength="255" autocomplete="email" />
    </div>
</x-config-section>

<x-config-section title="Mot de passe" :description="$editing ? 'Laisse ces champs vides pour garder le mot de passe actuel.' : 'Au moins 8 caractères.'">
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <x-field :label="$editing ? 'Nouveau mot de passe' : 'Mot de passe'" name="password" type="password" minlength="8" autocomplete="new-password" :required="! $editing" />
        <x-field label="Confirmer le mot de passe" name="password_confirmation" type="password" minlength="8" autocomplete="new-password" :required="! $editing" />
    </div>
</x-config-section>

@unless ($ownProfile)
    <x-config-section title="Société" description="L'utilisateur ne verra que les devis et les clients de cette société.">
        <div class="sm:max-w-sm">
            <label for="company_profile_id" class="field-label">Société assignée</label>
            <select id="company_profile_id" name="company_profile_id">
                <option value="">Aucune</option>
                @foreach ($companies as $company)
                    <option value="{{ $company->id }}" @selected(old('company_profile_id', $user->company_profile_id ?? null) == $company->id)>{{ $company->profile_name }}</option>
                @endforeach
            </select>
        </div>
    </x-config-section>
@endunless

<div class="flex flex-wrap items-center justify-between gap-2">
    <div>
        @if ($editing && ! $ownProfile)
            <button type="submit" form="delete-user" onclick="return confirm('Supprimer cet utilisateur ?')" class="btn btn-danger">Supprimer</button>
        @endif
    </div>
    <div class="flex gap-2">
        <a href="{{ $ownProfile ? route('dashboard') : route('users.index') }}" class="btn btn-secondary">Annuler</a>
        <button type="submit" class="btn btn-primary">{{ $editing ? 'Enregistrer' : 'Créer' }}</button>
    </div>
</div>
