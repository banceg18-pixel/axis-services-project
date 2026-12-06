# workflows — Documentation des workflows (MISSION §32.7)

## Vue d'ensemble

Observation du site source (sans jamais soumettre de données réelles — §2) :

| Workflow | Présent sur la source ? | Implémentation locale |
|---|---|---|
| Prise de rendez-vous | Oui (cœur de conversion) | ✅ Assistant multi-étapes (machine à états) |
| Contact | Oui (formulaire) | ✅ Formulaire validé |
| Newsletter | Oui (footer) | ✅ Formulaire validé |
| Estimation gratuite | Oui (page info → RDV) | ✅ Page + CTA vers RDV |
| Locator de bureaux | Oui | ✅ Recherche + statut ouvert/fermé live |
| Achat (panier/checkout) | **Non sur le site principal** — redirige vers le webshop externe `shop-comptoirdelor.be` | Liens externes conservés (whitelist). Pas de panier sur le site principal (fidèle à la source). |
| Change de devises | **Activité arrêtée** (cf. actualité « cesse ses activités de change ») | Non reproduit comme service actif. |
| Calculateur de prix (rachat) | **Absent** — l'estimation se fait en bureau, pas en ligne | Non inventé (§32.6). `PriceProvider`/`MockPriceProvider` prévus pour l'affichage des cours uniquement. |

Aucune donnée n'est envoyée au site source : `MailProvider=outbox` écrit dans `.mail-outbox/`, références préfixées `DEMO-` (§32.5).

---

## 1. Prise de rendez-vous (`/planifiez-votre-rendez-vous/`)

**Composant :** `features/appointment/AppointmentWizard.tsx` · **API :** `app/api/appointment/route.ts` · **Schéma :** `features/appointment/schema.ts`

Machine à états à 3 étapes (§32.3) :

```
service (étape 1)  ──valide──▶  details (étape 2)  ──soumission OK──▶  done (étape 3)
     ▲                              │
     └───────── back ◀──────────────┘   (accès direct à l'étape 2 sans étape 1 valide → retour forcé à l'étape 1)
```

- **Étape 1 — service + lieu + créneau** : service (vendre / acheter / estimation / retrait / autres), bureau, date (jours ouvrés calculés via `getNextOpenDates`), créneau (`getSlotsForDate` d'après les horaires du bureau). Garde : impossible de continuer sans les 4 champs valides.
- **Étape 2 — coordonnées** : civilité, prénom, nom, email, téléphone, message (facultatif). Validation zod, focus sur le premier champ en erreur, données conservées en cas d'erreur.
- **Étape 3 — confirmation** : récapitulatif + référence `DEMO-…`. Mention explicite de simulation.

**Persistance (§32.3, §45.7)** : `sessionStorage` conserve les valeurs entre étapes et au rafraîchissement ; effacé après succès. Préremplissage du bureau via `?bureau=<slug>` (liens du locator).

**Validation serveur** : même schéma zod, honeypot, limitation de débit. **Branchement futur** : remplacer `MailProvider` outbox par l'API de réservation réelle ; le `route.ts` ne contient aucune logique métier (valide puis délègue).

**Tests** : `tests/e2e/appointment.spec.ts` (parcours complet, garde d'étape, préremplissage) + `tests/unit/appointment-slots.test.ts`.

## 2. Contact (`/contact/`)

**Composant :** `features/contact/ContactForm.tsx` · **API :** `app/api/contact/route.ts`

Champs : type de question (général / enchères), agence, prénom, nom, email, téléphone, message. Validation zod partagée, honeypot, limitation de débit, `aria-invalid`/`aria-describedby`, focus premier champ en erreur, anti double-soumission (bouton désactivé pendant l'envoi). Succès → référence `DEMO-`.

**Tests** : `tests/e2e/forms.spec.ts` (champs vides, email invalide, données valides, injection HTML neutralisée).

## 3. Newsletter (footer)

**Composant :** `features/newsletter/NewsletterForm.tsx` · **API :** `app/api/newsletter/route.ts` · honeypot + limitation de débit + validation email.

## 4. Locator de bureaux (`/bureaux/`, home, `/province/[slug]/`, `/estimation-gratuite/`)

**Composant :** `features/location-finder/LocationFinder.tsx` (+ `BureauInfo.tsx` sur la fiche). Recherche par ville/code postal/province, statut **ouvert/fermé live** calculé par `services/opening-hours.ts` (pur, testé), carte Google Maps avec état de repli propre sans clé (§23). 190 bureaux (BE/NL/DE), tri BE d'abord.

## Points de branchement WordPress / API réels

- Contenu → `ContentSource` (`CONTENT_SOURCE=wp-rest|wpgraphql`).
- Réservation RDV / contact → `MailProvider` réel + éventuelle API métier.
- Cours des métaux → `PriceProvider` réel (clé côté serveur).
- Achat → webshop externe (déjà lié).
