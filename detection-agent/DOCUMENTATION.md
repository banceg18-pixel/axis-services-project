# Detection Agent — Audit de sécurité

> Agent d'audit de sécurité et ses rapports.

**Catégorie :** Outils & Agents
**Dossier dans le dépôt :** [`detection-agent/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/detection-agent)

## Présentation
Agent d'audit de sécurité (« securite-agent ») exécutable, qui produit des rapports d'analyse. Le binaire compilé et son archive vivent dans dist/ (sortie de build, non versionnée) ; le dossier rapports/ contient les rapports générés (ex. audit SimonTransit).

## Stack technique
`Node (agent compilé)` · `Markdown (rapports)`

## Démarrage rapide
```bash
# Agent fourni sous forme compilée dans dist/ (securite-agent[.zip]).
# Les rapports produits sont dans rapports/.
```

## Configuration & accès
Aucune variable d'environnement n'est requise pour le fonctionnement de base.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/detection-agent/`.

## Déploiement
Exécutable autonome.

## Documentation complémentaire
- [Rapport d'exemple](./rapports/rapport-securite-simontransit-local-2026-11-24.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
