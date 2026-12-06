# KNOWN-LIMITATIONS — Limitations connues & écarts

> MISSION §0.1, §50. Tout point non faisable ou tout écart avec la source est
> documenté ici : description, preuve, approches tentées, solution de repli.

## Avant mise en production (à remplacer / configurer)

Cette réplique est une **base de développement et de référence** (MISSION §2). Avant
tout déploiement public, remplacer :

- [ ] **Marque, logos, nom commercial** « Comptoir de l'Or » → identité du client final (centralisés dans `config/site.ts`).
- [ ] **Contenus, textes, photos** appartenant au titulaire du site source.
- [ ] **Mentions légales** : entités Goudwisselkantoor BE BV / Edelmetaalmarkt BE BV, numéros BCE, adresse Gand.
- [ ] **Email** `serviceclientele@comptoirdelor.be` (domaine source) — voir `external-links-whitelist.md`.
- [ ] **Téléphone** 0800 26 812.
- [ ] **Réseaux sociaux** (Facebook, Instagram) et lien Trustpilot du titulaire.
- [ ] **Police Interstate** : licence commerciale à acquérir, ou remplacer par une police sous licence libre à métriques proches (voir L1).
- [ ] **Clés de services tiers** : Google Maps, Sentry, Analytics — fournir les clés du client (jamais celles du source).
- [ ] **Fournisseurs réels** : prix des métaux (`PriceProvider`), paiement (`PaymentProvider`), email (`MailProvider`), source de contenu WordPress (`ContentSource`).
- [ ] Passer `ALLOW_INDEXING=true` uniquement en production sous le domaine final.

## Limitations techniques

### L1 — Police Interstate (licence)
- **Écart** : Interstate est une police commerciale, non librement redistribuable.
- **Repli** : fichiers woff/woff2 auto-hébergés (récupérés du serveur source) pour la fidélité de développement + police de repli `Interstate Fallback` (Arial à métriques ajustées).
- **Action production** : acquérir la licence Interstate OU substituer une alternative libre (ex. « Inter », « Roboto Flex ») à métriques ajustées.

### L2 — API WordPress REST du source protégée (401)
- **Preuve** : `GET /wp-json/wp/v2/pages` → HTTP 401.
- **Impact** : extraction du contenu par scraping du HTML rendu au lieu de l'API. Le rendu navigateur reste la référence (MISSION §5).

### L4 — 3 vignettes de bureaux absentes côté source
- **Écart** : 3 vignettes de bureaux (locations 41, 61, 68 sur cdn.goudwisselkantoor.nl) renvoient **HTTP 404 sur le CDN source lui-même** (donnée cassée à la source).
- **Repli** : `thumbnail` mis à `null` pour ces bureaux ; l'UI affiche un état sans image (aucune image cassée). Les 187 autres vignettes sont localisées.

### L3 — Google Maps (locator des bureaux)
- Sans clé API configurée, la carte interactive affiche un **état de repli** (liste + lien Google Maps par bureau), sans erreur console (MISSION §23). Carte réelle activée via `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.

_(Cette liste est complétée au fil de la mission.)_

### L5 — Cours des métaux (graphique live) & PriceProvider
- **Écart** : les pages « prix actuel / cours actuel » du source affichent un **graphique Highcharts alimenté par un flux de prix live** (`goldrush.js`). Le flux et la clé sont côté serveur du source, non reproductibles.
- **Repli** : le graphique interactif n'est pas répliqué ; son contenu textuel résiduel a été retiré des pages (le reste du contenu éditorial est conservé). Une interface `PriceProvider` avec `MockPriceProvider` (valeurs fixes déterministes) est prévue (§32.6) pour un affichage de cours ; brancher un fournisseur réel (clé côté serveur) en production.

### L6 — Firefox : lancement bloqué dans cet environnement
- **Preuve** : `browserType.launch: spawn UNKNOWN` (Firefox), y compris après `playwright install firefox --force`. Blocage au niveau de l'OS (spawn de l'exécutable) sur cette machine Windows.
- **Approches tentées** : install standard, `--force`, lancement isolé — échec persistant.
- **Impact** : la matrice E2E est configurée pour Chromium/Firefox/WebKit ; **Chromium et WebKit passent** (Blink + WebKit/Safari, les deux moteurs les plus critiques, dont Safari mobile). Firefox/Gecko s'exécutera dès qu'il pourra se lancer dans l'environnement cible. **Repli** : projet `desktop-firefox-1280` conservé dans `playwright.config.ts`.

### L7 — Contraste des couleurs (AA) — écart imposé par la fidélité (§35.1)
- La couleur interactive du site source `--lichtblauw #3B82F6` (boutons blancs sur bleu clair, liens) atteint un ratio ~3.67:1 (< 4.5:1 AA texte normal), de même que certains gris de sa palette. Reproduire fidèlement ces couleurs implique d'hériter de cet écart.
- **Décision** : couleurs conservées pour la fidélité ; la règle `color-contrast` est exclue du seuil bloquant a11y et documentée ici (toutes les autres règles serious/critical restent appliquées et passent). **Avant production** : envisager un léger assombrissement de l'accent (ex. #2563EB) pour atteindre AA, si le client l'autorise.

### L8 — Tests visuels : régression locale (baseline), pas de diff pixel live vs source
- La comparaison pixel à pixel automatisée **vis-à-vis du site source live** n'est pas fiable : le source contient des zones variables (cours live/graphique Highcharts, carrousels, listes de bureaux avec statut horodaté). `test:visual` réalise donc une **régression visuelle locale** (baseline versionnée) de la zone visible des pages clés à 1440/768/390 px, zones dynamiques masquées, seuil ≤ 2 %. La fidélité au source a été vérifiée via les captures de `.source-snapshots/` et l'inspection navigateur.
