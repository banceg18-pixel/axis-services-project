# RDPFlex — Récapitulatif des phases 0 à 9

Document de relecture de fin de projet. Chaque phase est sur sa propre branche git, chacune partant de la précédente : `phase-1-foundations` → `phase-2-funnel` → `phase-3-payments` → `phase-4-provisioning` → `phase-5-providers` → `phase-6-customer-space` → `phase-7-back-office` → `phase-8-videos` → `phase-9-production`. La dernière contient tout.

## Lancer et tester

```bash
npm install
npm run dev          # site + worker + base locale, http://localhost:3000
npm test             # tests unitaires
npm run build && npm run test:e2e   # tests de bout en bout (base dédiée rdpflex_e2e)
```

Comptes de développement (si `SEED_DEV_USERS=true` au seed) : voir `prisma/seed.ts`. Le back-office demande la double authentification.

Tout ce qui coûte de l'argent est simulé : paiements (page de paiement simulée), fournisseurs (serveurs simulés), e-mails (affichés dans le terminal du serveur). Le banc d'essai `/admin/simulation` règle les délais, force des pannes de fournisseurs et avance l'horloge.

## Phase par phase

| Phase | Ce qui est livré | Comment le vérifier |
| --- | --- | --- |
| 0. État des lieux | `docs/PHASE0_AUDIT.md`, `docs/DESIGN_SYSTEM.md` | Lecture |
| 1. Fondations | Schéma complet, Better Auth (2FA admin), back-office catalogue (offres, villes, plans, durées, prix, change), paramètres, journal d'audit | `/admin` : modifier une offre, un prix ; le site suit |
| 2. Site et tunnel | Nouveaux textes (proposition, `docs/COPY_PROPOSAL.md`), offres, configurateur, tunnel en 4 étapes, devis figé 30 min, EUR et USD | `/commander` jusqu'au récapitulatif |
| 3. Paiement | Interface de paiement (simulation et Stripe Checkout), webhooks signés et idempotents, remboursements, litiges | Payer sur la page simulée ; rembourser depuis l'admin |
| 4. Livraison simulée | Worker (file pg-boss), moteur de livraison, bascule vers le fournisseur suivant (même ville puis même pays), remboursement automatique si tout échoue, e-mail « RDP prêt » avec fichier `.rdp`, suivi de livraison | Payer : la page commande suit la livraison ; `/admin/simulation` pour forcer des pannes |
| 5. Fournisseurs réels | Adaptateurs Vultr et Contabo prêts (jamais appelés en réel), OVHcloud en suivi manuel seulement (pas d'API pour le mot de passe Windows) ; `docs/PROVIDERS.md` | Tests unitaires contre une fausse API ; premier test réel après votre accord |
| 6. Espace client et cycle de vie | Tableau de bord avec compte à rebours, fiche RDP (accès, mot de passe sur confirmation, `.rdp`, redémarrage), renouvellement, reçus PDF, compte, support, `/guide` ; rappels J-7/J-3/J-1, suspension, suppression | `/espace` ; test de bout en bout de l'expiration complète sur horloge simulée |
| 7. Back-office complet | Tableau de bord d'activité et alertes, commandes (filtres, export CSV, chronologie complète), RDP, clients (notes, blocage), support, abus (formulaire public, suspension en un clic), aperçu des e-mails, rôle support limité | `/admin` |
| 8. Vidéos | 8 vidéos Remotion (`apps/videos`) aux couleurs du site, en paysage pour le site et en vertical pour les réseaux, intégrées avec chargement différé | Page d'accueil, `/guide`, espace client vide |
| 9. Mise en production | Revue de sécurité (`docs/SECURITY_REVIEW.md`, CSP, limitation de débit), `/api/health`, alertes d'erreurs, `docs/RUNBOOK.md` (déploiement, sauvegardes avec exercice de restauration réussi, incidents), Docker, CI GitHub Actions, textes légaux complétés, `robots.txt` et `sitemap.xml` | Lecture des documents ; la CI tourne au premier push sur GitHub |

## Critères d'acceptation globaux

| Critère | État |
| --- | --- |
| Une commande passe de l'offre au RDP livré sans intervention humaine | Oui, en simulation (test de bout en bout) ; en réel après le premier test fournisseur |
| Un même webhook rejoué ne crée jamais un second serveur | Oui (testé) |
| Un fournisseur en échec déclenche le suivant ; si tous échouent : remboursement, e-mail client, alerte admin | Oui (testé) |
| Un RDP non renouvelé est suspendu à l'échéance puis supprimé à la fin du délai de grâce | Oui (testé sur horloge simulée) |
| Aucun nom de fournisseur côté client (pages et e-mails) | Oui (tests automatiques des pages publiques, de l'espace client et de tous les e-mails) |
| Lighthouse mobile ≥ 90 en performance et accessibilité | Accessibilité 100 (accueil, guide, tunnel). Performance mesurée sur ce poste, que Lighthouse signale lui-même comme trop lent pour sa simulation : accueil 56 à 72 (75 à 80 une fois le CPU calibré), guide 76 à 78 (84 à 91 calibré). Partait de 42. **À confirmer avec PageSpeed Insights sur le site déployé** (runbook) |

## Décisions et informations attendues de votre part

1. **Stripe** : quelle société détient le compte (le Bénin n'est pas couvert) ; le paiement en USDC exige une entité américaine. Puis les clés de test pour essayer le vrai Stripe.
2. **Fournisseurs** : accord écrit sur la revente ; comptes et clés API ; votre feu vert pour le premier serveur réel (docs/PROVIDERS.md). Pour OVHcloud, valider la piste Public Cloud ou l'abandon de l'automatique.
3. **Prix** : le vrai fichier de coûts (les plans actuels sont marqués « exemple »), le coefficient, la marge minimale, le délai de grâce.
4. **Textes** : valider la proposition de textes du site (phase 2) et faire relire les modèles légaux par un juriste.
5. **E-mails** : confirmer Resend et configurer le domaine `notify.rdpflex.com`.
6. **Hébergement** : compte DigitalOcean, accès au DNS chez Hostinger, dépôt GitHub (pour la CI).
7. **Mot de passe dans l'e-mail d'accès** : actuellement inclus (réglable dans Paramètres) ; la variante « lien sécurisé vers l'espace client » est prête.
8. **Remotion** : licence gratuite tant que l'entreprise compte 3 personnes au plus.
