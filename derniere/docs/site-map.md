# site-map — Cartographie du site source

> MISSION §6. Arborescence lisible + workflows. Généré/complété à partir du crawl
> (`registry/routes.json`) et des sitemaps.

## Langues
- **FR** — https://www.comptoirdelor.be/ (périmètre de cette réplique)
- NL — https://www.goudwisselkantoor.nl/ (domaine distinct, **hors périmètre**)

## Sitemaps source
- `sitemaps/sitemap-index-fr.xml` → page / location / news / blog
- **516 URLs FR** au total.

## Arborescence (par type — détail dans registry/routes.json)

- **/** — Accueil
- **acheter/** (produits & catégories : or, argent, platine/palladium, montres, lingots, pièces…)
- **vendre/** (or, argent, bijoux, pièces, lingots, diamants, montres, or dentaire, platine… + pages ville)
- **echanger-des-devises/** — change de devises (⚠️ activité arrêtée — voir actualité « cesse ses activités de change »)
- **vente-aux-encheres/** — enchères
- **bureaux/[slug]** — 190 fiches bureau (Belgique + quelques villes DE/FR frontalières)
- **province/[slug]** — regroupement de bureaux par province (23)
- **actualités/[slug]** — actualités / presse (48)
- **un-bien-precieux/** — blog / guides (38)
- **base-de-connaissances/** — base de connaissances
- **faq/** — FAQ (23)
- **critiques/** — avis clients
- **a-propos-de-nous/** (+ chronologie, qui-sommes-nous, offres d'emploi)
- **planifiez-votre-rendez-vous/** — prise de RDV
- **contact/** — contact
- **estimation-gratuite/** — estimation
- **nos-services/**, **paiements/**, **paiement-en-especes/**
- Pages « prix » : prix-actuel-de-lor, prix-actuel-de-largent, cours-actuel-du-platine, cours-actuel-du-palladium, que-signifie-le-prix-de-l-or…
- Pages légales : declaration-de-confidentialite, conditions-generales, avertissement, bce
- **newsletter/**, inscription-piece-or
- **404** — page d'erreur (à répliquer)

## Workflows identifiés (à confirmer/compléter au crawl → docs/workflows.md)
1. **Estimation / rachat** (vendre) — cœur métier : sélection type d'objet → infos → calcul → RDV/soumission.
2. **Prise de rendez-vous** (bureau + créneau).
3. **Contact** (formulaire).
4. **Achat de produits** (lingots/pièces) — panier éventuel / renvoi webshop.
5. **Newsletter** (inscription).
6. **Locator de bureaux** (recherche géographique + carte).
7. Change de devises — **arrêté** (à confirmer, sinon reproduire l'état « service arrêté »).
