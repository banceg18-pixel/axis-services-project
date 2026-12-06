# Replicator — Moteur de réplication de sites

> Moteur universel : colle une URL, il réplique et re-marque le site.

**Catégorie :** Outils & Agents
**Dossier dans le dépôt :** [`replicator/`](https://github.com/banceg18-pixel/axis-services-project/tree/main/replicator)

## Présentation
Moteur professionnel de réplication de sites web : on fournit une URL, l'application analyse le site réel dans un vrai navigateur, télécharge les assets, harmonise le graphisme, re-marque et prépare le déploiement. Backend Python + frontend, packagé en Docker (pensé pour un Space type Hugging Face, port 7860).

## Stack technique
`Python` · `Docker` · `Scraping / navigateur` · `Frontend web`

## Démarrage rapide
```bash
# Avec Docker
docker build -t replicator . && docker run -p 7860:7860 replicator

# ou les scripts fournis : install.bat puis start.bat (Windows)
```

## Configuration & accès
Aucune variable d'environnement n'est requise pour le fonctionnement de base.

> 🔐 **Secrets.** Les vraies valeurs (mots de passe, clés API, accès hébergement et bases de données) **ne figurent pas** dans ce dépôt public. Elles sont regroupées, en local et hors dépôt, dans `_ACCES-PRIVE-axis/replicator/`.

## Déploiement
Docker (render.yaml fourni ; Space HF port 7860).

## Documentation complémentaire
- [README d'origine](./README.md)

---
<sub>Fiche générée pour le dépôt [axis-services-project](https://github.com/banceg18-pixel/axis-services-project). Les dépendances (`node_modules`), les fichiers de build et les secrets ne sont pas versionnés.</sub>
