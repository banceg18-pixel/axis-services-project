# Rapport de sécurité — Simon Transit

- **Cible auditée (Phase A) :** `http://localhost:3100` — site web Simon Transit, Next.js 16 (build **dev**), lancé depuis `Desktop/Container Website/web`.
- **Phase B (VPS prod `2.25.20.181`) :** NON réalisée — IP injoignable et non vérifiable (voir § Non testé).
- **Autorisation :** propriétaire (site développé et déployé par l'utilisateur).
- **Date :** 2026-11-24.
- **Méthode :** white-box (lecture du code) + black-box local (curl, crawl Playwright, nuclei, ffuf).
- **Outils :** nmap, nuclei (templates à jour), ffuf, subfinder, wafw00f, crawl.py, openssl, curl. Non disponibles : nikto, whatweb, testssl.

## Synthèse

| # | Faille | Gravité | Statut |
|---|--------|---------|--------|
| 1 | Secrets en clair sur le disque (mot de passe admin, SSH root, chemins des secrets) | Élevée | Confirmée |
| 2 | Mot de passe admin probablement resté la valeur initiale | Élevée | Potentielle (à vérifier) |
| 3 | En-tête Content-Security-Policy (et Permissions-Policy) absent | Moyenne | Confirmée |
| 4 | Aucune limitation de débit sur les API `/contact` et `/checkout` | Moyenne | Confirmée |
| 5 | Domaine `simontransit.fr` non résolu (NXDOMAIN) | Moyenne | Confirmée |

## Détail

### 1. Secrets en clair sur le disque — Élevée (Confirmée)
- **Catégorie :** A01/A02 OWASP — exposition de données sensibles.
- **Emplacement :** `Desktop/Container Website/ACCES-EN-LIGNE.local.md`.
- **Description :** le fichier contient, en clair, le mot de passe du compte admin du back-office, la cible SSH `root@<VPS>`, et l'emplacement des secrets serveur (`/etc/simontransit`). Le dossier n'est pas un dépôt git (pas de fuite via commit), mais le fichier reste en clair sur le Bureau.
- **Preuve :** fichier lu pendant l'audit (contenu non reproduit ici).
- **Exploitation possible :** toute personne ou tout processus ayant accès au Bureau — sauvegarde, synchronisation cloud (OneDrive), partage de dossier, poste compromis — obtient d'un coup un accès **administrateur** au back-office et un accès **root SSH** au serveur. C'est le chemin d'intrusion le plus court de tout le périmètre.

### 2. Mot de passe admin probablement initial — Élevée (Potentielle)
- **Catégorie :** A07 OWASP — authentification.
- **Emplacement :** back-office `gestion.simontransit.fr` (compte `contacts@simontransit.fr`).
- **Description :** le fichier d'accès indique « à changer après la première connexion », ce qui suggère que le mot de passe est encore celui généré à l'installation.
- **Preuve :** mention explicite dans `ACCES-EN-LIGNE.local.md`. Non vérifié en ligne (back-office injoignable, et aucune authentification n'a été tentée).
- **Exploitation possible :** si le mot de passe n'a pas été changé, un attaquant qui obtient le fichier (faille n°1) se connecte directement au back-office avec les droits admin (commandes, devis, données clients).

### 3. CSP / Permissions-Policy absentes — Moyenne (Confirmée)
- **Catégorie :** A05 OWASP — mauvaise configuration de sécurité.
- **Emplacement :** réponses HTTP (défini dans `web/next.config.mjs`).
- **Description :** les en-têtes HSTS, `X-Content-Type-Options`, `X-Frame-Options` et `Referrer-Policy` sont présents, mais **aucune `Content-Security-Policy`** ni `Permissions-Policy`.
- **Preuve :** `curl -I http://localhost:3100/` → pas d'en-tête `content-security-policy` ; `next.config.mjs` ne le définit pas.
- **Exploitation possible :** en cas de faille XSS (ou d'injection via un futur CMS/scripts tiers), rien ne limite l'exécution de scripts ni l'exfiltration ; aucune restriction non plus des API navigateur (caméra, géoloc, etc.).

### 4. Pas de limitation de débit sur les API — Moyenne (Confirmée)
- **Catégorie :** A04 OWASP — absence de limitation de ressources.
- **Emplacement :** `POST /api/contact`, `POST /api/checkout`.
- **Description :** aucune limite de débit, ni CAPTCHA côté serveur (seul un honeypot anti-bot basique existe sur le formulaire de contact). Aucune temporisation entre requêtes.
- **Preuve :** lecture de `web/app/api/contact/route.ts` et `web/app/api/checkout/route.ts` — aucun mécanisme de rate-limiting.
- **Exploitation possible :** envoi massif de requêtes → spam d'e-mails via Resend (coût, mise en liste noire du domaine expéditeur), inondation du back-office Laravel (« Commandes »), génération en masse de liens de paiement Bridge.

### 5. Domaine non résolu — Moyenne (Confirmée)
- **Catégorie :** disponibilité / configuration.
- **Emplacement :** `simontransit.fr`, `www.simontransit.fr`, `gestion.simontransit.fr`.
- **Description :** les trois noms renvoient **NXDOMAIN** sur un résolveur public (8.8.8.8) ; le domaine n'est pas délégué/résolu.
- **Preuve :** `nslookup simontransit.fr 8.8.8.8` → Non-existent domain. (Les sous-domaines ont été trouvés via les journaux de certificats, signe qu'ils ont existé.)
- **Exploitation possible :** site public indisponible. Selon le statut d'enregistrement du domaine, un nom non délégué peut aussi être la cible d'une reprise (réenregistrement par un tiers).

## Points vérifiés SANS faille (contexte — code plutôt sain)
- Montants de commande **recalculés côté serveur** ; les prix envoyés par le client ne sont jamais utilisés.
- Validation des entrées (e-mail, quantités bornées 1–99, longueurs coupées) sur les deux API.
- Formulaire de contact : honeypot anti-bot, et sujet d'e-mail nettoyé des retours chariot (**pas d'injection d'en-tête**).
- Client back-office : URL construite depuis une variable d'environnement, pas depuis l'entrée utilisateur (**pas de SSRF**), clé d'API côté serveur.
- Fichiers sensibles non servis : `/.env`, `/.env.local`, `/.git/config`, `/AGENTS.md` → 404.
- Méthodes HTTP : `GET` sur les API → 405 ; en-tête `X-Powered-By` désactivé.
- **nuclei** : aucun résultat sur la cible locale.

## Non testé / limites
- **VPS de production `2.25.20.181` (Phase B)** : non audité. L'IP ne répond pas (ping perdu, HTTPS muet sur `simontransit.fr` et `gestion.simontransit.fr` via cette IP) et ne peut être confirmée comme étant le bon serveur (domaine non résolu, plage d'adresses atypique pour Hostinger). Scan refusé pour ne pas viser un tiers par erreur.
- **Back-office Laravel** (`gestion`) : non audité (injoignable). C'est pourtant la cible la plus sensible (données clients, devis) — à auditer séparément une fois joignable.
- **Découverte de contenu (ffuf)** : peu concluante en local (le serveur de dev recompile chaque route, ce qui n'est pas représentatif de la prod). À relancer contre la prod.
- **Build dev** : l'audit local porte sur le serveur de développement ; la prod (`next start`) peut différer (gestion des erreurs, en-têtes du reverse-proxy nginx, fichiers statiques).
