# Axis Services — Catalogue des projets

Dépôt central regroupant **22 projets** (sites, boutiques, plateformes et outils).
Chaque dossier contient le **code source** (hors dépendances et secrets) et une fiche
**`DOCUMENTATION.md`** décrivant le projet de bout en bout : présentation, stack,
démarrage, configuration/accès et déploiement.

📄 **Présentation PDF (liens cliquables)** : [`PRESENTATION.pdf`](./PRESENTATION.pdf)

---

## 🔐 Accès & secrets
Ce dépôt est **public**. Pour cette raison, **aucun mot de passe, clé API, fichier `.env`
réel ou identifiant d'hébergement n'y est versionné** — un secret publié ici serait
immédiatement compromis.

Chaque projet documente *où* vont ses accès (via ses fichiers `.env.example`). Les
**vraies valeurs** sont regroupées séparément, **en local et hors dépôt**, dans le dossier
`_ACCES-PRIVE-axis/` (une sous-dossier par projet). Pour inclure un jour les vrais accès
dans la documentation, il faudrait d'abord **passer ce dépôt en privé**.

---

## 📦 Les projets

### Fintech & Crédit

| Projet | Description | Documentation |
| :-- | :-- | :-- |
| **[Fuse — Site marketing fintech](./project/)** | Réplique haute-fidélité du site marketing « Fuse Fintech ». | [📄 Fiche](./project/DOCUMENTATION.md) |
| **[QuickConfort — Courtier en prêt immobilier](./quick-credit-new/)** | Site vitrine de prospection pour un courtier en crédit immobilier. | [📄 Fiche](./quick-credit-new/DOCUMENTATION.md) |
| **[QuickConso — Crédit à la consommation](./quick-credit-new-2/)** | Site vitrine de prospection pour le crédit à la consommation. | [📄 Fiche](./quick-credit-new-2/DOCUMENTATION.md) |
| **[QuickCredit — Plateforme de crédit](./quickcredit/)** | Monorepo crédit : front React/Vite + back applicatif. | [📄 Fiche](./quickcredit/DOCUMENTATION.md) |
| **[Axis Fintech — Comparateur de frais](./axis-fintech-app/)** | Comparateur de frais : web Next.js + application mobile Flutter. | [📄 Fiche](./axis-fintech-app/DOCUMENTATION.md) |
| **[Payments Solutions (pacrau)](./payments-solutions/)** | Base d'application de solutions de paiement. | [📄 Fiche](./payments-solutions/DOCUMENTATION.md) |

### E-commerce & Boutiques

| Projet | Description | Documentation |
| :-- | :-- | :-- |
| **[TATOS — Boutique d'électroménager](./electromenager-site/)** | Boutique e-commerce complète, front Next.js + admin WordPress headless. | [📄 Fiche](./electromenager-site/DOCUMENTATION.md) |
| **[Maison Joubert — Boutique (maisonjoubert.shop)](./nouveau-dossier/)** | Boutique Next.js + WordPress headless, déploiement VPS. | [📄 Fiche](./nouveau-dossier/DOCUMENTATION.md) |
| **[Kingsman Candy — Boutique one-page](./kingsman/)** | Site une page avec boutique, paiement Stripe + repli WhatsApp. | [📄 Fiche](./kingsman/DOCUMENTATION.md) |
| **[Sweet Morels — Boulangerie](./new-boulangerie/)** | Site de boulangerie/pâtisserie, Next.js animé. | [📄 Fiche](./new-boulangerie/DOCUMENTATION.md) |
| **[FoxBike — Boutique vélo (réplique CycleZone)](./bike/)** | Réplique fidèle du template Framer « CycleZone », rebrandée FoxBike. | [📄 Fiche](./bike/DOCUMENTATION.md) |
| **[Foxbike — Base de site (scaffold)](./foxbike/)** | Scaffold Next.js (base de travail FoxBike). | [📄 Fiche](./foxbike/DOCUMENTATION.md) |

### Répliques & Sites vitrines

| Projet | Description | Documentation |
| :-- | :-- | :-- |
| **[Strata — Réplique (template technologie)](./axis-website/)** | Réplique fidèle en Next.js du template Webflow « Strata ». | [📄 Fiche](./axis-website/DOCUMENTATION.md) |
| **[Sparkles — Réplique (service de nettoyage)](./clean-website/)** | Réplique Next.js du template Webflow « Sparkles » (nettoyage NYC). | [📄 Fiche](./clean-website/DOCUMENTATION.md) |
| **[Comptoir de l'Or — Réplique (WordPress headless)](./derniere/)** | Réplique frontend fidèle de comptoirdelor.be, prête pour WP headless. | [📄 Fiche](./derniere/DOCUMENTATION.md) |
| **[Halo Studio — Réplique](./replication/)** | Réplique Next.js du site « Halo Studio ». | [📄 Fiche](./replication/DOCUMENTATION.md) |
| **[Simon Transit — Front headless WordPress](./container-website/)** | Front Next.js headless pour Simon Transit (branché WordPress + Bridge). | [📄 Fiche](./container-website/DOCUMENTATION.md) |

### Plateformes métier

| Projet | Description | Documentation |
| :-- | :-- | :-- |
| **[RDPFlex — Location de serveurs RDP](./rdp-app/)** | Plateforme de location de serveurs Windows (RDP) à la demande. | [📄 Fiche](./rdp-app/DOCUMENTATION.md) |
| **[KASSA — Système de caisse (POS)](./kassa/)** | Point de vente : backend Laravel + front React, dockerisé. | [📄 Fiche](./kassa/DOCUMENTATION.md) |
| **[Refonte — Back-office « Quotes Generator »](./refonte/)** | Réplique Laravel du back-office de devis de SimonTransit. | [📄 Fiche](./refonte/DOCUMENTATION.md) |

### Outils & Agents

| Projet | Description | Documentation |
| :-- | :-- | :-- |
| **[Replicator — Moteur de réplication de sites](./replicator/)** | Moteur universel : colle une URL, il réplique et re-marque le site. | [📄 Fiche](./replicator/DOCUMENTATION.md) |
| **[Detection Agent — Audit de sécurité](./detection-agent/)** | Agent d'audit de sécurité et ses rapports. | [📄 Fiche](./detection-agent/DOCUMENTATION.md) |

---

## 🚀 Cloner le dépôt
```bash
git clone https://github.com/banceg18-pixel/axis-services-project.git
cd axis-services-project
```
Puis, dans le dossier d'un projet, suivez sa fiche `DOCUMENTATION.md` (section
« Démarrage rapide »).

## 🧹 Ce qui n'est pas versionné
Pour garder le dépôt léger et sûr, sont **exclus** de chaque projet :
- les dépendances (`node_modules/`, `vendor/`, `.venv/`, `.dart_tool/`…) ;
- les sorties de build (`.next/`, `dist/`, `build/`, `out/`…) ;
- les **secrets** (`.env`, `.env.local`, `*.local.md`, identifiants) ;
- les **dumps de référence** (copies scrapées des sites originaux : `reference/`,
  `audit/`, `_cache/`, `compare/`…) et les médias lourds.

Les modèles `.env.example` et la documentation sont conservés.

---
<sub>Catalogue généré automatiquement. Dépôt : <a href="https://github.com/banceg18-pixel/axis-services-project">banceg18-pixel/axis-services-project</a>.</sub>
