# Kassa — Design system

## 1. Source et accès

- Référence : artefact « Kassa » (type Design System), https://claude.ai/artifact/7m1pqKRuhmXQVy6Zb2f1xc
- **Accès réel** : oui. Les fichiers source ont été récupérés le 2026-10-28 dans `design-reference/project/` :
  `tokens.json`, `tokens.css`, `components/bundle.css` (classes `ks-*`), et 10 maquettes d'écrans HTML + 9 composants de base, chacun avec son guide `README.md`.
- Il s'agit de **maquettes HTML/CSS statiques** (pas de code React). Les composants seront portés en React à partir de ce CSS exact.

## 2. Écart majeur entre la référence et le cahier des charges

La référence a été conçue pour **un autre modèle** : Bitcoin + Lightning, BTCPay Server, dérivation d'adresses par **xPub**, **abonnement fixe** (19/49/129 €/mois, « 0 % de commission »), plugins CMS.

Le cahier des charges impose : **USDT TRC-20 sur TRON**, **commission par paiement facturée périodiquement**, pas de BTCPay.

Règle appliquée : **le système visuel est repris à l'identique** (tokens, typographie, composants, mises en page, hiérarchie). **Le contenu métier est adapté** :

| Référence | Kassa (cahier des charges) |
|---|---|
| Montants `0,00184 BTC` + `≈ 122,90 €` | `122,90 USDT` (2 décimales à l'affichage ; montant exact à payer en 6 décimales sur la page de paiement) — pas d'équivalent EUR au MVP |
| Puces `ks-chip` BTC / LN | `USDT` · `TRC-20` |
| Onglets Bitcoin / Lightning sur la page de paiement | Supprimés (un seul réseau) ; bandeau « Réseau TRON (TRC-20) uniquement » |
| Clé xPub, 3 adresses dérivées | Adresse TRON `T…` + vérification de contrôle |
| Statuts Nouvelle / En attente / Traitement / Payée / Expirée / Invalide | Statuts §5 de la spec, libellés FR (voir §6) |
| Carte « Frais Kassa 0 € · Abonnement Pro » | « Commissions dues » (registre réel) |
| Landing : tarifs abonnement, comparatif « 0 % » | Tarification par commission (taux paramétrable, affiché depuis la config) ; comparatif reformulé sans chiffres concurrents non sourcés |
| Témoignage « Nos clients paient en bitcoin… » (écran Connexion) | **Retiré** (témoignage inventé interdit) → message produit factuel |
| « Aucun document d'identité demandé » | **Retiré** (ne pas présenter l'absence de KYC comme un argument) |
| Plugins WooCommerce / PrestaShop / Shopify | Reportés ; écran Intégrations = API + webhooks + clés |
| « Magasins » multiples, sélecteur `ks-store` | Conservé visuellement pour l'entreprise active (un seul business au MVP) |

## 3. Tokens (repris à l'identique)

Fichier source : `design-reference/project/tokens.css` → copié tel quel dans `frontend/src/design-system/tokens.css`, exposé à Tailwind via `theme.extend` (`colors.brand = 'var(--brand)'`, etc.).

### Couleurs (clair / sombre)

| Token | Clair | Sombre | Usage |
|---|---|---|---|
| surface-000 | #f4f7f6 | #0c1412 | Fond de page |
| surface-100 | #ffffff | #131d1a | Cartes, sidebar, modales |
| surface-200 | #eaf0ee | #1b2723 | En-têtes de tableau, retraits |
| line | #d6e0dc | #2a3a35 | Bordures fines |
| line-strong | #7c8f88 | #5b6f68 | Bordures de champs |
| ink | #0f1d19 | #e7efec | Texte |
| ink-muted | #4b5e57 | #9db0a9 | Texte secondaire |
| brand | #0b6a5b | #3cc0a5 | Action principale, actif |
| brand-strong | #08544a | #62d4bc | Hover, liens |
| on-brand | #ffffff | #04201a | Texte sur brand |
| brand-soft | #dff1ec | #163a33 | Fond doux |
| brand-ink | #0a5548 | #93e3d1 | Texte sur brand-soft |
| accent | #f0a23a | #f4b259 | Accent (ici : puce réseau USDT/TRC-20, CTA inscription sur `deep`) — jamais en texte |
| on-accent | #2a1700 | #2a1700 | Texte sur accent |
| deep | #0d2a24 | #0a201b | Héro, panneau auth, code |
| on-deep | #e3f3ee | #e3f3ee | Texte sur deep |
| success / -soft | #17733f / #ddf2e5 | #53c98c / #173826 | Confirmé |
| warning / -soft | #8a5300 / #fbedd4 | #f0b44c / #3a2c12 | En attente, partiel |
| danger / -soft | #b03a24 / #fbe3dd | #ff8a73 / #3d1d17 | Expiré, échec, destructif |
| focus-ring | #0b6a5b | #62d4bc | Contour 2 px, offset 2 px |

Couleurs littérales présentes dans les maquettes (à conserver) : `#b9d6cd` et `#a9cbc1` (texte secondaire sur `deep`), `#3d5a52` (bordure bouton secondaire sur `deep`), `#8fb5aa` (commentaires de code), `#ffffff` (fond QR — obligatoire pour la lisibilité du scan, quel que soit le thème).

### Typographie (Google Fonts)

| Style | Famille | Taille / interligne | Graisse | Autre |
|---|---|---|---|---|
| display | Space Grotesk | 52 / 56 | 600 | ls −1px — héro landing uniquement |
| h1 | Space Grotesk | 30 / 36 | 600 | ls −0.4px — titre de page |
| h2 | Space Grotesk | 21 / 28 | 600 | titre de carte |
| stat | Space Grotesk | 28 / 32 | 600 | chiffres clés |
| h3 | IBM Plex Sans | 16 / 22 | 600 | |
| body | IBM Plex Sans | 15 / 22 | 400 | |
| small | IBM Plex Sans | 13 / 18 | 400 | |
| label | IBM Plex Sans | 12 / 16 | 600 | ls 0.6px, capitales |
| mono | IBM Plex Mono | 13 / 20 | 400 | adresses, hash, clés, références |

Graisses chargées : Space Grotesk 500/600/700, IBM Plex Sans 400/500/600, IBM Plex Mono 400/500. En production, polices **auto-hébergées** (fichiers woff2 via `@fontsource`) pour la CSP et la confidentialité.

### Espacements, rayons, ombres

- Espacements (pas de 4 px) : 4, 8, 12, 16, 24, 32, 48 (`space-1…space-12`).
- Rayons : sm 6 px (badges, petits boutons), md 10 px (boutons, champs), lg 16 px (cartes), pill 999 px.
- Ombres : `shadow-card` (cartes), `shadow-pop` (page de paiement, modales, menus, drawer).

## 4. Inventaire des composants (référence → React)

| Référence (CSS) | Composant React | Variantes / mesures exactes |
|---|---|---|
| `ks-btn` | `Button` | primary, secondary, ghost, danger, accent ; tailles sm 32 px, md 40 px, lg 48 px ; block ; disabled opacity .45 ; ajout : état `loading` (spinner) |
| `ks-field`, `ks-input`, `ks-help`, `ks-error` | `Field`, `Input`, `Textarea`, `Select` | hauteur 42 px, bordure `line-strong`, `--mono`, `--invalid` |
| `ks-check` | `Checkbox` | 16 px, accent-color brand |
| `ks-switch` | `Switch` (Radix) | 38×22, pastille 16 px |
| `ks-badge` | `Badge` | neutral, warning, brand, success, danger ; 24 px, pastille 6 px |
| `ks-chip` | `NetworkChip` | 22 px, mono 11 px, fond accent |
| `ks-card`, `__head`, `__body` | `Card`, `CardHeader`, `CardBody` | padding head 16/24, body 24 |
| `ks-stat` | `StatCard` | label / value / sub / up |
| `ks-table` | `DataTable` | th `surface-200` 12 px capitales ; td 12/16 ; `num`, `mono` ; **ajout** : tri, pagination, vue cartes mobile |
| `ks-copy` | `CopyField` | 42 px, mono 13, bouton Copier avec retour « Copié » |
| `ks-callout` | `Callout` | info, warning, danger |
| `ks-steps` | `Stepper` | done / current |
| `ks-app`, `ks-side`, `ks-nav`, `ks-nav-sec`, `ks-store`, `ks-logo` | `AppShell`, `Sidebar`, `NavItem`, `NavSection`, `BusinessSwitcher`, `Logo` | sidebar 240 px, nav 38 px |
| `ks-main`, `ks-top`, `ks-crumb` | `PageHeader` | une seule action principale à droite |
| `ks-avatar` | `Avatar` | 32 px |
| `ks-qr` | `QrCode` | 200 px, padding 12, fond blanc |
| `ks-code` | `CodeBlock` | fond deep, mono |
| `.drawer` (Factures) | `DetailDrawer` | 400 px, `shadow-pop` ; plein écran sur mobile |
| `.timer` (Paiement) | `CountdownBanner` | fond warning-soft |
| `.otp` (Connexion) | `OtpInput` | cases 46×54 |
| `.tl` (Factures) | `StatusTimeline` | points 10 px brand / line-strong |
| `.kv` | `KeyValueList` | colonne libellé 130 px |
| `.big` (Paiement) | `SuccessMark` | 72 px success-soft |

Composants **ajoutés** (absents de la référence, construits avec les mêmes tokens) : `Dialog`/`ConfirmDialog`, `Toast`, `Skeleton`, `EmptyState`, `Pagination`, `FilterChips`, `SearchInput`, `DropdownMenu`, `Tabs`, `Tooltip`, `ErrorState`, `Chart` (Recharts stylé : barres `brand-soft` / `brand`, axes 11 px `ink-muted`, comme l'histogramme de la référence).

## 5. Écrans

| Écran référence | Écran Kassa | Notes |
|---|---|---|
| Landing | `/` + pages publiques | Nav et héro `deep`, sections 56/48 px |
| Connexion | `/register`, `/login`, `/2fa`, `/forgot-password` | Panneau gauche 420 px `deep` |
| TableauDeBord | `/app` | 4 StatCards, histogramme 12 semaines, « Votre configuration », paiements récents |
| CreerMagasin + LierPortefeuille | `/app/onboarding/*` | Stepper : Entreprise → Facturation → Portefeuille → Vérification → Terminé |
| Factures (liste + drawer) | `/app/payments` (demandes/paiements) **et** `/app/invoices` (factures de commission) | Même pattern liste + drawer |
| PagePaiement | `/pay/:reference` | Carte 420 px, états attente / confirmé + états d'erreur ajoutés |
| Integrations | `/app/developers` (clés API, webhooks, docs) | |
| Administration | `/admin/*` | |
| — (absent) | Portefeuilles, Commissions, Notifications, Paramètres, Assistance, Admin paiements/rapprochement/finance | Construits sur les mêmes patterns |

Navigation commerçant (sections de la référence « Pilotage » / « Magasin » conservées) :
- **Pilotage** : Vue d'ensemble · Paiements · Demandes de paiement · Commissions · Factures
- **Configuration** : Portefeuilles · Développeurs (API) · Webhooks · Notifications · Paramètres
- Pied : Sécurité & 2FA · Assistance · profil

## 6. Libellés de statut

| Code | Libellé | Badge |
|---|---|---|
| created / pending | En attente | warning |
| detected | Détecté | brand |
| confirming | Confirmation… | brand |
| confirmed | Confirmé | success |
| underpaid | Montant insuffisant | warning |
| overpaid | Montant excédentaire | warning |
| expired | Expiré | danger |
| failed | Échoué | danger |
| cancelled | Annulé | neutral |
| review_required | Vérification manuelle | danger |

Factures : Brouillon (neutral), Émise (brand), Partiellement réglée (warning), Réglée (success), En retard (danger), Annulée (neutral), Contestée (warning).

## 7. Ton (repris de la référence)
Français, vouvoiement, phrases courtes ; boutons à l'infinitif (« Créer une demande », « Copier l'adresse ») ; rassurer aux étapes sensibles (« Kassa ne peut pas dépenser vos fonds », « Ne saisissez jamais votre phrase de récupération ») ; pas d'emoji ; le statut est toujours écrit en toutes lettres.

## 8. Responsive (absent de la référence — conçu pour Kassa)

| Largeur | Comportement |
|---|---|
| ≥ 1280 | Maquettes de référence à l'identique |
| 1024–1279 | Grilles 4 → 2 colonnes, drawer en superposition |
| 768–1023 | Sidebar en tiroir (barre supérieure avec logo + menu) |
| < 768 | Tableaux → cartes empilées ; page de paiement plein écran ; boutons `block` ; cibles tactiles ≥ 44 px ; `main` padding 16 px |
