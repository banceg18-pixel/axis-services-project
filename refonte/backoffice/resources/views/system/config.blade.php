@extends('layouts.app')
@section('title', 'Système')

@php
    $tabs = ['mail' => 'E-mails', 'woo' => 'WooCommerce', 'app' => 'Application', 'tools' => 'Maintenance', 'pwd' => 'Mot de passe'];
@endphp

@section('content')
<div x-data="{ tab: location.hash.slice(1) || 'mail' }">
    <x-list-banner title="Système" />

    <x-config-tabs :tabs="$tabs" />

    <form method="POST" :action="'{{ route('system.config.update') }}#' + tab" x-show="['mail', 'woo', 'app'].includes(tab)">
        @csrf
        <div x-show="tab === 'mail'">
            <x-config-section title="Serveur d'envoi" description="Permet d'envoyer les devis par e-mail aux clients.">
                <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <label class="field-label">Mode d'envoi</label>
                        <select name="MAIL_MAILER">
                            <option value="smtp" @selected($env['MAIL_MAILER']==='smtp')>SMTP (production)</option>
                            <option value="log" @selected($env['MAIL_MAILER']==='log')>Journal (test, aucun envoi réel)</option>
                            <option value="sendmail" @selected($env['MAIL_MAILER']==='sendmail')>Sendmail (serveur local)</option>
                        </select>
                    </div>
                    <x-field label="Serveur SMTP" name="MAIL_HOST" :value="$env['MAIL_HOST']" />
                    <x-field label="Port" name="MAIL_PORT" type="number" :value="$env['MAIL_PORT']" hint="587 pour TLS, 465 pour SSL." />
                    <div>
                        <label class="field-label">Chiffrement</label>
                        <select name="MAIL_ENCRYPTION">
                            <option value="tls" @selected($env['MAIL_ENCRYPTION']==='tls')>TLS (recommandé)</option>
                            <option value="ssl" @selected($env['MAIL_ENCRYPTION']==='ssl')>SSL</option>
                            <option value="null" @selected(!$env['MAIL_ENCRYPTION'])>Aucun</option>
                        </select>
                    </div>
                    <x-field label="Identifiant" name="MAIL_USERNAME" :value="$env['MAIL_USERNAME']" autocomplete="off" />
                    <x-field label="Mot de passe" name="MAIL_PASSWORD" type="password" autocomplete="new-password" placeholder="••••••••" hint="Laissez vide pour conserver le mot de passe actuel." />
                    <x-field label="Adresse d'expédition" name="MAIL_FROM_ADDRESS" type="email" :value="$env['MAIL_FROM_ADDRESS']" />
                    <x-field label="Nom d'expédition" name="MAIL_FROM_NAME" :value="$env['MAIL_FROM_NAME']" />
                </div>
            </x-config-section>
        </div>

        <div x-show="tab === 'woo'" x-cloak>
            <x-config-section title="Connexion WooCommerce" description="Clés à générer dans WooCommerce : Réglages, Avancé, API REST.">
                <div class="space-y-4">
                    <x-field label="URL de la boutique" name="WC_STORE_URL" type="url" :value="$env['WC_STORE_URL']" />
                    <x-field label="Consumer Key" name="WC_CONSUMER_KEY" :value="$env['WC_CONSUMER_KEY']" autocomplete="off" />
                    <x-field label="Consumer Secret" name="WC_CONSUMER_SECRET" type="password" autocomplete="new-password" placeholder="••••••••" hint="Laissez vide pour conserver la valeur actuelle." />
                </div>
            </x-config-section>
        </div>

        <div x-show="tab === 'app'" x-cloak>
            <x-config-section title="Adresse de l'application" description="Utilisée dans les liens envoyés aux clients.">
                <x-field label="URL de l'application" name="APP_URL" type="url" :value="$env['APP_URL']" />
            </x-config-section>
        </div>

        <div class="mb-4 flex justify-end">
            <button type="submit" class="btn btn-primary">Enregistrer</button>
        </div>
    </form>

    <div x-show="tab === 'mail'" x-cloak>
        <x-config-section title="Tests" description="Vérifiez la configuration enregistrée.">
            <div class="tool-row">
                <form action="{{ route('system.test-mail') }}" method="POST" class="flex w-full flex-wrap gap-2">
                    @csrf
                    <input type="email" name="to" required value="{{ $env['MAIL_FROM_ADDRESS'] }}" aria-label="Adresse du destinataire du test" class="min-w-0 flex-1">
                    <button type="submit" class="btn btn-secondary">Envoyer un e-mail de test</button>
                </form>
            </div>
            <div class="tool-row">
                <span class="text-sm text-gray-700">Génération d'un PDF de test</span>
                <form action="{{ route('system.test-pdf') }}" method="POST">@csrf
                    <button type="submit" class="btn btn-secondary">Tester le PDF</button>
                </form>
            </div>
        </x-config-section>
    </div>

    <div x-show="tab === 'woo'" x-cloak>
        <x-config-section title="Test" description="Vérifiez la connexion enregistrée.">
            <div class="tool-row">
                <span class="text-sm text-gray-700">Connexion à la boutique</span>
                <form action="{{ route('system.test-woocommerce') }}" method="POST">@csrf
                    <button type="submit" class="btn btn-secondary">Tester la connexion</button>
                </form>
            </div>
        </x-config-section>
    </div>

    <div x-show="tab === 'tools'" x-cloak>
        <x-config-section title="Maintenance" description="Opérations courantes, sans perte de données.">
            <div class="tool-row">
                <span class="text-sm text-gray-700">Vider le cache de l'application</span>
                <form action="{{ route('system.clear-cache') }}" method="POST">@csrf
                    <button type="submit" class="btn btn-secondary">Vider le cache</button>
                </form>
            </div>
        </x-config-section>
        <x-config-section title="Zone sensible" description="Ces actions sont définitives." class="!border-red-200">
            <div class="tool-row">
                <span class="text-sm text-gray-700">Supprimer les images produits en cache</span>
                <form action="{{ route('system.clear-images') }}" method="POST" onsubmit="return confirm('Supprimer toutes les images produits en cache ?')">@csrf
                    <button type="submit" class="btn btn-danger">Supprimer les images</button>
                </form>
            </div>
            <div class="tool-row">
                <span class="text-sm text-gray-700">Supprimer les devis et clients de la société active</span>
                <form action="{{ route('system.reset-active-company') }}" method="POST" onsubmit="return confirm('Supprimer DÉFINITIVEMENT tous les devis et clients de la société active ?')">@csrf
                    <button type="submit" class="btn btn-danger">Supprimer</button>
                </form>
            </div>
            <div class="tool-row">
                <span class="text-sm text-gray-700">Supprimer les devis et clients de toutes les sociétés</span>
                <form action="{{ route('system.reset-all-data') }}" method="POST" onsubmit="return confirm('Supprimer DÉFINITIVEMENT tous les devis et clients de TOUTES les sociétés ?')">@csrf
                    <button type="submit" class="btn btn-danger">Tout supprimer</button>
                </form>
            </div>
        </x-config-section>
    </div>

    <div x-show="tab === 'pwd'" x-cloak>
        <x-config-section title="Changer mon mot de passe" description="8 caractères minimum. Vous restez connecté après le changement.">
            <form method="POST" :action="'{{ route('system.change-password') }}#' + tab" class="max-w-md space-y-4">
                @csrf
                <x-field label="Mot de passe actuel" name="current_password" type="password" required autocomplete="current-password" />
                <x-field label="Nouveau mot de passe" name="new_password" type="password" required minlength="8" autocomplete="new-password" />
                <x-field label="Confirmer le nouveau mot de passe" name="new_password_confirmation" type="password" required minlength="8" autocomplete="new-password" />
                <button type="submit" class="btn btn-primary">Mettre à jour</button>
            </form>
        </x-config-section>
    </div>
</div>
@endsection
