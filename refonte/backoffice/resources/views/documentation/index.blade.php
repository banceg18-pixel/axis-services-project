@extends('layouts.app')
@section('title', 'Documentation')

@php
    $chapters = [
        'connexion' => 'Se connecter',
        'accueil' => "L'accueil",
        'notifications' => 'Notifications et profil',
        'commandes' => 'Traiter les commandes',
        'nouveau-devis' => 'Créer un devis',
        'devis' => 'Suivre et envoyer un devis',
        'espace-client' => "L'espace client",
        'clients' => 'Gérer les clients',
        'pilotage' => 'Piloter son activité',
        'societe' => 'Configuration : Société',
        'systeme' => 'Configuration : Système',
        'parametres' => 'Configuration : Paramètres',
        'utilisateurs' => 'Configuration : Utilisateurs',
        'mon-profil' => 'Mon profil',
    ];
@endphp

@push('head')
<style>
    .doc-chapter { scroll-margin-top: 1rem; }
    .doc-chapter h2 { margin-bottom: .25rem; font-size: 1.0625rem; font-weight: 900; color: #111827; }
    .doc-chapter h3 { margin: 1.25rem 0 .25rem; font-size: .9375rem; font-weight: 900; color: #111827; }
    .doc-chapter p { font-size: .875rem; color: #374151; line-height: 1.5; }
    .doc-steps { margin: .5rem 0; padding-left: 1.25rem; list-style: decimal; font-size: .875rem; color: #374151; line-height: 1.6; }
    .doc-note { margin: .75rem 0; border-left: 3px solid #6b7280; background: #f1f3f6; padding: .5rem .75rem; font-size: .8125rem; color: #374151; }
</style>
@endpush

@section('content')
<div>
    <x-list-banner title="Documentation" />

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="Sommaire" class="list-card !mb-0 self-start lg:sticky lg:top-4">
            <p class="mb-2 text-sm font-black text-gray-900">Sommaire</p>
            <ol class="grid grid-cols-1 gap-0.5 sm:grid-cols-2 lg:grid-cols-1">
                @foreach ($chapters as $id => $label)
                    <li><a href="#{{ $id }}" class="menu-item">{{ $loop->iteration }}. {{ $label }}</a></li>
                @endforeach
            </ol>
        </nav>

        <div class="min-w-0">
            <section id="connexion" class="doc-chapter list-card">
                <h2>1. Se connecter</h2>
                <p>L'accès est réservé aux comptes créés depuis Configuration, Utilisateurs.</p>
                <ol class="doc-steps">
                    <li>Saisissez votre e-mail et votre mot de passe.</li>
                    <li>Cliquez sur « Se connecter » : vous arrivez sur l'accueil.</li>
                </ol>
                <x-doc-figure image="connexion" alt="Page de connexion" :legend="['Votre adresse e-mail.', 'Votre mot de passe. L\'œil permet de l\'afficher.', 'Le bouton de connexion.']" />
                <p class="doc-note">Mot de passe oublié : il n'existe pas de lien de récupération. Demandez à une personne ayant un compte de le changer depuis Configuration, Utilisateurs. Après 5 essais en une minute, la connexion est bloquée temporairement.</p>
            </section>

            <section id="accueil" class="doc-chapter list-card">
                <h2>2. L'accueil</h2>
                <p>L'accueil donne une vue rapide de l'activité et permet de créer un devis ou un client en un clic.</p>
                <x-doc-figure image="accueil" alt="Page d'accueil" :legend="['La navbar : Accueil, Commandes, Devis, Clients et Pilotage.', 'Création rapide d\'un devis ou d\'un client.', 'Les chiffres clés : chiffre d\'affaires, mois en cours, conversion, clients.', 'La répartition des devis par statut, avec filtres de période et de source.', 'L\'activité commerciale. Passez de Montants à Volumes, et survolez la courbe pour voir le détail.']" />
                <p>Tout en bas, « Devis récents » liste les cinq dernières commandes et devis. Le bouton œil ouvre le devis.</p>
            </section>

            <section id="notifications" class="doc-chapter list-card">
                <h2>3. Notifications et profil</h2>
                <h3>Voir les notifications</h3>
                <p>Un point rouge sur la cloche signale des commandes à traiter. Cliquez sur la cloche pour voir les cinq dernières, puis sur une ligne pour ouvrir la commande.</p>
                <x-doc-figure image="notifications" alt="Liste des notifications ouverte" :legend="['La cloche et son point rouge.', 'Une commande à traiter : numéro, client et date.']" />
                <h3>Le menu du profil</h3>
                <p>Cliquez sur votre nom, en haut à droite.</p>
                <x-doc-figure image="menu-profil" alt="Menu du profil ouvert" :legend="['Modifier vos informations et votre mot de passe.', 'Ouvrir la Configuration : Société, Système, Paramètres, Utilisateurs.', 'Ouvrir cette documentation.', 'Quitter la plateforme.']" />
            </section>

            <section id="commandes" class="doc-chapter list-card">
                <h2>4. Traiter les commandes</h2>
                <p>Une commande est une demande reçue, venue de la boutique ou d'une demande de devis, qui n'a pas encore été envoyée au client. Dès qu'elle est envoyée, elle passe dans la liste Devis. Le bouton « Synchroniser WooCommerce », aussi présent sur Devis et Clients, récupère les 50 dernières commandes de la boutique : il ajoute les nouvelles, met à jour celles encore à traiter et crée les clients manquants. Pour traiter une commande, ouvrez-la, contrôlez le PDF, puis cliquez sur « Envoyer par e-mail » (voir chapitre 6).</p>
                <x-doc-figure image="commandes" alt="Liste des commandes" :legend="['La liste des commandes, avec le nombre à traiter.', 'Créer un devis manuellement.', 'Rechercher par numéro, nom ou e-mail du client.', 'Ouvrir les filtres.', 'Le bouton œil ouvre la commande.', 'Plus d\'actions : aperçu, téléchargement, suppression.', 'Importer et mettre à jour les commandes de la boutique.']" />
                <h3>Filtrer la liste</h3>
                <ol class="doc-steps">
                    <li>Cliquez sur « Filtres ».</li>
                    <li>Choisissez les valeurs voulues, puis cliquez sur « Appliquer ». « Réinitialiser » retire les filtres.</li>
                </ol>
                <x-doc-figure image="filtres" alt="Filtres de la liste ouverts" :legend="['L\'origine de la commande : demande de devis, panier ou manuel.', 'Si le RIB a déjà été envoyé ou non.']" />
                <h3>Actions d'une ligne</h3>
                <x-doc-figure image="menu-ligne" alt="Menu d'actions d'une ligne" :legend="['Voir le PDF dans un popup.', 'Télécharger le PDF.', 'Supprimer la commande. Une confirmation est demandée.']" />
            </section>

            <section id="nouveau-devis" class="doc-chapter list-card">
                <h2>5. Créer un devis</h2>
                <p>Cliquez sur « Nouveau devis » depuis l'accueil, les Commandes, les Devis ou la fiche d'un client. Le formulaire s'ouvre dans un popup.</p>
                <ol class="doc-steps">
                    <li>Recherchez le client et cliquez sur son nom dans la liste.</li>
                    <li>Ajoutez les produits : importez-les depuis la boutique, reprenez-les dans l'historique du client, ou saisissez-les à la main.</li>
                    <li>Indiquez la désignation, la quantité et le prix unitaire de chaque ligne.</li>
                    <li>Réglez la TVA, la livraison et la remise.</li>
                    <li>Vérifiez les conditions, puis cliquez sur « Créer le devis ».</li>
                </ol>
                <x-doc-figure image="nouveau-devis" alt="Formulaire de nouveau devis, haut" :legend="['La recherche du client, obligatoire.', 'L\'import d\'un produit depuis WooCommerce.', 'Ajouter une ligne vide.', 'La désignation du produit.', 'La quantité.', 'Le prix unitaire.']" />
                <p>Le total se recalcule à chaque saisie. Le bouton ☰ d'une ligne permet de la déplacer, le bouton + d'ajouter une image, et la croix de la retirer. Retirez toute ligne restée vide, sinon le devis ne peut pas être créé.</p>
                <x-doc-figure image="nouveau-devis-suite" alt="Formulaire de nouveau devis, bas" :legend="['La date de fin de validité.', 'La langue du devis : français ou allemand.', 'Les conditions de paiement.', 'Des notes, reprises sur le PDF.', 'Créer le devis.']" />
                <p class="doc-note">Le devis est créé en brouillon : rien n'est envoyé au client tant que vous ne cliquez pas sur « Envoyer par e-mail ». Un devis ne se modifie pas après sa création ; pour le corriger, supprimez-le depuis le menu ⋮ de la liste, puis recréez-le.</p>
            </section>

            <section id="devis" class="doc-chapter list-card">
                <h2>6. Suivre et envoyer un devis</h2>
                <p>La liste Devis regroupe tout ce qui n'est plus une commande à traiter : brouillons, devis envoyés, acceptés, refusés et expirés.</p>
                <x-doc-figure image="devis" alt="Liste des devis" :legend="['La liste des devis.', 'Cliquez sur Devis, Total, Statut ou Date pour trier.', 'Ouvrir le devis.']" />
                <p>Un devis envoyé passe en Expiré une fois sa date de validité dépassée. Le renvoyer par e-mail lui redonne une nouvelle période de validité.</p>
                <h3>La fiche d'un devis</h3>
                <x-doc-figure image="fiche-devis" alt="Fiche d'un devis" :legend="['Voir le PDF dans un popup.', 'Télécharger le PDF.', 'Envoyer le devis au client par e-mail.', 'Envoyer les coordonnées bancaires, une fois le devis envoyé.', 'Changer la langue du PDF et de l\'e-mail.', 'Copier le lien de l\'espace client.']" />
                <h3>Envoyer le devis</h3>
                <ol class="doc-steps">
                    <li>Ouvrez le devis et contrôlez l'aperçu du PDF.</li>
                    <li>Cliquez sur « Envoyer par e-mail » et confirmez.</li>
                    <li>Le statut passe à Envoyé. Le client reçoit un e-mail avec le lien vers son espace. Le PDF n'est pas joint.</li>
                </ol>
                <h3>Envoyer le RIB</h3>
                <ol class="doc-steps">
                    <li>Cliquez sur « Envoyer le RIB ».</li>
                    <li>Indiquez le pourcentage à payer, puis « Envoyer » et confirmez.</li>
                </ol>
                <h3>Voir le PDF</h3>
                <x-doc-figure image="apercu-pdf" alt="Aperçu du PDF dans un popup" :legend="['Télécharger le PDF affiché.']" />
            </section>

            <section id="espace-client" class="doc-chapter list-card">
                <h2>7. L'espace client</h2>
                <p>C'est la page que voit votre client depuis le lien reçu, sans mot de passe. Il y consulte son devis, puis l'accepte ou le refuse. Le refus demande une confirmation. Le statut se met à jour automatiquement. Les boutons n'apparaissent que sur un devis envoyé et encore valable.</p>
                <x-doc-figure image="espace-client" alt="Espace client public" :legend="['Le client accepte : le devis passe en Accepté et compte dans les gains.', 'Le client refuse : le devis passe en Refusé.']" />
            </section>

            <section id="clients" class="doc-chapter list-card">
                <h2>8. Gérer les clients</h2>
                <x-doc-figure image="clients" alt="Liste des clients" :legend="['Créer un client.', 'Rechercher un client.', 'Ouvrir la fiche du client.']" />
                <h3>Créer un client</h3>
                <x-doc-figure image="nouveau-client" alt="Formulaire de nouveau client" :legend="['Prénom et nom.', 'E-mail et téléphone.', 'Le type : Particulier (TVA) ou Professionnel (HT).', 'Créer le client.']" />
                <h3>La fiche d'un client</h3>
                <x-doc-figure image="fiche-client" alt="Fiche d'un client" :legend="['Créer un devis pour ce client.', 'Modifier ses informations.', 'L\'historique de ses devis.']" />
                <h3>Modifier ou supprimer un client</h3>
                <x-doc-figure image="modifier-client" alt="Modification d'un client" :legend="['Identité.', 'Coordonnées.', 'Enregistrer les changements.', 'Supprimer le client. Une confirmation est demandée.']" />
            </section>

            <section id="pilotage" class="doc-chapter list-card">
                <h2>9. Piloter son activité</h2>
                <p>Pilotage réunit toutes les statistiques de la plateforme. Le filtre de période s'applique à toute la page, celui de source à tout sauf « Nouveaux clients ».</p>
                <x-doc-figure image="pilotage" alt="Haut de la page Pilotage" :legend="['La période : mois en cours, 30 jours, 3 mois, 12 mois, année, ou depuis le début.', 'La source : panier, demande de devis ou manuel.', 'Les gains : total des devis acceptés sur la période.', 'Le taux de conversion : part des devis envoyés qui sont acceptés.']" />
                <p>Sous la plupart des chiffres, la flèche compare à la période précédente de même durée. « Pas de comparaison » signifie que cette période était à zéro. La période « Depuis le début » n'a pas de comparaison.</p>
                <x-doc-figure image="pilotage-complet" alt="Page Pilotage complète" :legend="['Les devis par statut.', 'L\'activité dans le temps, en montants ou en volumes.', 'Les gains par origine.', 'Les clients qui rapportent le plus.', 'Les produits les plus vendus.']" />
                <p class="doc-note">Les gains correspondent au montant des devis acceptés. Ils additionnent des montants HT et TTC. Ce n'est pas une marge : la plateforme ne connaît pas vos coûts d'achat.</p>
            </section>

            <section id="societe" class="doc-chapter list-card">
                <h2>10. Configuration : Société</h2>
                <p>Ouvrez le menu du profil, puis « Configuration ». Les pages passent en gris et une nouvelle navbar apparaît.</p>
                <x-doc-figure image="societe" alt="Liste des sociétés" :legend="['Les profils de société.', 'E-mails, boutique et application.', 'Textes, PDF et tarifs.', 'Les comptes d\'accès.', 'Créer un profil de société.', 'Modifier le profil.']" />
                <ol class="doc-steps">
                    <li>« Activer » choisit le profil utilisé pour les nouveaux devis.</li>
                    <li>Le menu ⋮ réinitialise les données ou supprime le profil. Activez un autre profil avant de supprimer celui-ci.</li>
                </ol>
                <p class="doc-note">La réinitialisation efface définitivement les devis et les clients du profil.</p>
            </section>

            <section id="systeme" class="doc-chapter list-card">
                <h2>11. Configuration : Système</h2>
                <x-doc-figure image="systeme" alt="Page Système" :legend="['Les onglets : E-mails, WooCommerce, Application, Maintenance, Mot de passe.', 'Enregistrer. E-mails, WooCommerce et Application sont enregistrés ensemble.']" />
                <ol class="doc-steps">
                    <li><strong>E-mails</strong> : le serveur d'envoi, avec un test d'e-mail et de PDF.</li>
                    <li><strong>WooCommerce</strong> : l'adresse de la boutique, les clés et un test de connexion.</li>
                    <li><strong>Application</strong> : l'adresse de référence de l'application.</li>
                    <li><strong>Maintenance</strong> : vider le cache, et la zone sensible.</li>
                    <li><strong>Mot de passe</strong> : changer votre mot de passe.</li>
                </ol>
                <p class="doc-note">Les actions de la zone sensible sont définitives. Faites une sauvegarde avant de les utiliser.</p>
            </section>

            <section id="parametres" class="doc-chapter list-card">
                <h2>12. Configuration : Paramètres</h2>
                <x-doc-figure image="parametres" alt="Page Paramètres" :legend="['Les onglets : Entreprise, Conditions PDF, Marque et signature, E-mails, Coordonnées bancaires, Livraison.', 'Enregistrer. Tous les onglets sont enregistrés ensemble.']" />
                <ol class="doc-steps">
                    <li><strong>Entreprise</strong> : coordonnées et mentions de la société.</li>
                    <li><strong>Conditions PDF</strong> : les textes imprimés sur le devis, en français et en allemand.</li>
                    <li><strong>Marque et signature</strong> : le logo, sa taille, la couleur principale et le signataire.</li>
                    <li><strong>E-mails</strong> : les messages envoyés aux clients et la notification interne. Gardez <code>@{{quote_link}}</code> dans l'e-mail du devis : c'est lui qui insère le lien.</li>
                    <li><strong>Coordonnées bancaires</strong> : le RIB transmis aux clients.</li>
                    <li><strong>Livraison</strong> : les tarifs suggérés à la création d'un devis.</li>
                </ol>
            </section>

            <section id="utilisateurs" class="doc-chapter list-card">
                <h2>13. Configuration : Utilisateurs</h2>
                <x-doc-figure image="utilisateurs" alt="Liste des utilisateurs" :legend="['Créer un compte.', 'Rechercher un utilisateur.', 'Modifier le compte.']" />
                <ol class="doc-steps">
                    <li>Cliquez sur « Nouvel utilisateur ».</li>
                    <li>Renseignez le nom, l'e-mail et un mot de passe de 8 caractères minimum, deux fois.</li>
                    <li>Choisissez une société pour limiter ce compte à ses devis et ses clients, ou « Aucune » pour tout voir, puis cliquez sur « Créer ».</li>
                    <li>Communiquez ses identifiants à la personne.</li>
                </ol>
                <p>Pour supprimer un compte, ouvrez-le puis cliquez sur « Supprimer ». Vous ne pouvez pas supprimer votre propre compte. Tout compte garde l'accès à la Configuration, y compris à la zone sensible.</p>
            </section>

            <section id="mon-profil" class="doc-chapter list-card">
                <h2>14. Mon profil</h2>
                <x-doc-figure image="mon-profil" alt="Page Mon profil" :legend="['Votre nom affiché.', 'Votre e-mail de connexion.', 'Un nouveau mot de passe, à laisser vide pour garder l\'actuel.', 'Enregistrer.']" />
            </section>
        </div>
    </div>
</div>
@endsection
