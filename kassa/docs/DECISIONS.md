# Kassa — Registre des décisions

Format : **ID — Titre** · Statut (`Décidé` = imposé par le cahier des charges ou choix secondaire documenté ; `Proposé` = recommandation en attente de validation ; `Ouvert` = information manquante).

## Décisions imposées par le cahier des charges

**D-001 — Modèle de commission différée** · Décidé
Le client paie directement le commerçant ; Kassa enregistre une commission dans un registre interne et facture périodiquement. Pas de prélèvement automatique, pas de garde.

**D-002 — TRON Mainnet / USDT TRC-20 uniquement** · Décidé

**D-003 — Stack** · Décidé
React + TypeScript strict + Tailwind + TanStack Query + RHF/Zod ; Laravel + PostgreSQL + Sanctum ; files et scheduler.

## Choix techniques secondaires (documentés, modifiables)

**D-010 — Vite + React Router plutôt que Next.js** · Décidé
Le backend est Laravel ; le frontend est une SPA pure. Next.js n'apporterait que le SSR du site public, non critique au MVP. Pré-rendu statique possible plus tard.

**D-011 — Composants maison `ks-*` + primitives Radix** · Décidé
La référence fournit un CSS exact ; les composants shadcn/ui seraient restylés au point de perdre leur intérêt. On utilise shadcn/ui seulement comme source de primitives accessibles (Dialog, Dropdown, Tabs, Tooltip, Switch), habillées avec les tokens Kassa.

**D-012 — Montants en unités entières `NUMERIC(38,0)` + brick/math** · Décidé

**D-013 — Identifiants ULID** · Décidé

**D-014 — Fortify pour l'authentification et la 2FA** · Décidé

**D-015 — Redis pour files, cache, verrous, rate limiting** · Décidé

**D-016 — Pest, Vitest, Playwright** · Décidé

**D-017 — Lucide pour les icônes, Recharts pour les graphiques** · Décidé (la référence autorise Lucide explicitement)

**D-018 — Polices auto-hébergées (@fontsource)** · Décidé — mêmes familles que la référence, compatible CSP.

**D-019 — Monorepo `backend/` + `frontend/` + `e2e/` + `docs/`, Docker Compose pour PostgreSQL, Redis, Mailpit** · Décidé

**D-020 — PHP 8.3, Laravel 13** · Décidé — Laravel 13.39 installé le 2026-10-28 (Sanctum 4, Pest 4.7, brick/math 1.0).

**D-027 — Client Redis `predis`** · Décidé — l'extension PHP `redis` n'est pas installée sur le poste ; `predis` (PHP pur) évite une dépendance système.

**D-028 — Versions frontend** · Décidé — Vite 6, React 19, TypeScript 5.8 (strict + `noUncheckedIndexedAccess`), Tailwind CSS 4 (les tokens de la référence sont exposés via `@theme inline`), React Router 8, TanStack Query 5, Zod 4, Recharts 3, Lucide, Vitest 3.

**D-029 — Thème sombre** · Décidé — le thème suit la préférence système via l'attribut `data-theme` de la référence (répond à O-011).

## Propositions à valider

**D-004 — Modèle d'adresses : adresse principale + montant unique** · Proposé
Voir `BLOCKCHAIN_DESIGN.md` §3. Alternative xPub écartée (coûts de consolidation TRON, export xPub non disponible dans les portefeuilles grand public). À réévaluer après le MVP.

**D-005 — Suffixe de montant unique : pas de 0,0001 USDT, max 0,0999, payé par le client** · Proposé

**D-006 — Base de commission = montant demandé (hors suffixe)** · Proposé

**D-007 — Fournisseur : TronGrid en principal, interface pour un second** · Proposé

**D-008 — Finalité = bloc solidifié (+0 bloc), délai max 10 min** · Proposé

**D-009 — Vérification d'adresse : signature (TronLink) ou micro-transfert de ~1 TRX** · Proposé

**D-021 — Création de demandes live bloquée tant que l'adresse n'est pas vérifiée** · Proposé

**D-022 — Délai de sécurité de 24 h après changement d'adresse principale** · Proposé

**D-023 — Règlement de commission confirmé automatiquement si envoyé depuis une adresse vérifiée, sinon validation admin** · Proposé

**D-024 — Plugins CMS de la référence (WooCommerce, PrestaShop, Shopify) reportés après le MVP** · Proposé

**D-025 — Pas d'affichage d'équivalent EUR au MVP** · Proposé

**D-026 — Une entreprise par compte au MVP (schéma multi-membres prêt)** · Proposé

## Points ouverts (information manquante)

**O-001 — Taux de commission réel** (démo : 2 % / 200 bps, sans minimum)
**O-002 — Fréquence de facturation et délai d'échéance** (défaut proposé : mensuel, 14 jours)
**O-003 — Politique de relance et de suspension** (défaut proposé : J-3/J0/J+3/J+7, suspension J+15 désactivée par défaut)
**O-004 — Adresse TRON de réception des commissions Kassa** (à fournir par vous, saisie par un super-admin)
**O-005 — Adresse TRON de vérification (micro-transferts)** (peut être la même que O-004)
**O-006 — Nom de domaine** (ex. conceptuel `kassa.example`)
**O-007 — Fournisseur e-mail transactionnel** (Mailpit en local)
**O-008 — Hébergement cible** (VPS + Docker, PaaS Laravel type Forge/Cloud, etc.)
**O-009 — Pays ciblés et analyse réglementaire** (bloquant pour le lancement commercial, pas pour le développement)
**O-010 — Politique pour les paiements excédentaires / remboursements** (Kassa ne peut pas rembourser ; le commerçant rembourse lui-même — faut-il un ajustement de commission ?)
**O-011 — Mode sombre** : la référence fournit un thème sombre complet ; proposé : supporté, suivant la préférence système.
