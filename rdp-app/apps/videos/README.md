# Vidéos RDPFlex (Remotion)

Les vidéos motion design du site (cahier des charges §10), écrites en React avec [Remotion](https://www.remotion.dev/). Paquet npm séparé du site, pour ne pas mêler les dépendances ; il lit les mêmes tokens (`../../src/design/tokens.ts`) et les mêmes polices que le site.

> **Licence Remotion** : gratuite pour une entreprise de 3 personnes au plus. Au-delà, une licence entreprise est payante (conditions sur remotion.dev).

## Les 8 compositions

| Id | Durée | Où sur le site | Contenu |
| --- | --- | --- | --- |
| `hero` | 16 s | Accueil, en tête | Ville sur la carte, configuration, paiement, e-mail « RDP prêt », ouverture du Bureau à distance |
| `process` | 20 s | « Comment ça marche » (4 extraits de 5 s, un par étape) | Choisir, ville et durée, payer, se connecter |
| `configurator` | 12 s | Tarifs, bloc « Configurer mon RDP » | Curseurs processeurs, mémoire, stockage ; le prix suit |
| `locations` | 12 s | Localisations, au-dessus de la liste | Les villes du catalogue s'allument sur la carte |
| `guide-windows` | 16 s | `/guide`, section Windows | Connexion Bureau à distance, adresse IP, identifiants, certificat, bureau |
| `guide-mobile` | 16 s | `/guide`, section macOS, iPhone, iPad | Windows App : ajouter un PC, identifiants, bureau |
| `space` | 15 s | Espace client vide | Compte à rebours, rappel par e-mail, renouvellement |
| `behind` | 24 s | Accueil, section « En coulisses » | Commande, choix de l'infrastructure, création, vérification, accès ; surveillance et support |

Chaque composition existe en paysage (`<id>`, 1920 × 1080, pour le site) et en vertical (`<id>-vertical`, 1080 × 1920, pour les réseaux sociaux : titre en haut, scène au centre, marque en bas).

## Règles de mouvement

Celles du site (docs/DESIGN_SYSTEM.md §3, « Personnalité de mouvement ») : entrées longues et amorties en courbe expo-out, sans rebond, décalages de 0,075 s (texte) à 0,1 s (cartes), couche d'ambiance lente et linéaire (pointillés qui défilent, halo qui respire). Chaque vidéo part du canevas vide et y revient : la boucle est invisible. Aucun nom ni logo de fournisseur ou de marque tierce, aucune vraie personne : icônes génériques, adresse IP de documentation (203.0.113.10).

## Textes et données

Tous les textes et chiffres sont des props (`src/content.ts`) : une version anglaise ou un nouveau prix se rend sans retoucher les scènes. La carte des localisations reprend les villes actives de la base au moment du rendu (si la base locale tourne), sinon la liste par défaut.

## Commandes

```bash
npm install
npm run studio          # aperçu interactif
npm run render:all      # tout le rendu (environ 1 h)
npm run render:all -- hero space   # seulement certaines vidéos
```

Pour rendre avec le Chrome du poste (sans téléchargement) : définir `REMOTION_BROWSER` avec le chemin de `chrome.exe`.

Sorties :

- site : `../../public/videos/<id>.mp4` (H.264 ; les fichiers VP9/WebM produits ici ne se décodaient pas dans Chrome) et `.jpg` (affiche), plus `process-1` à `process-4` ; objectif moins de 2 Mo par vidéo, contrôlé par le script ;
- réseaux sociaux : `out/social/<id>-vertical.mp4` et `.jpg` (non versionnés, à régénérer).
