# Design system — application mobile

Référence unique pour le front Flutter. Les valeurs vivent dans `mobile/lib/theme.dart` (`C`, `R`, `T`, `Mo`) et les composants dans `mobile/lib/widgets.dart`. Un écran n'écrit jamais une couleur, un rayon ou une taille de texte en dur : il prend un jeton.

## Couleurs

| Jeton | Valeur | Usage |
|---|---|---|
| `C.forest` | `#0B4650` | Couleur de marque : bouton principal, onglet actif, cartes héros |
| `C.accent` | `#E6FF2B` | Action principale **sur fond sombre uniquement**, mises en valeur sur la couleur de marque. Texte `forest` dessus |
| `C.bg` | `#FFFFFF` | Fond de tous les écrans |
| `C.surface` | `#F9F7F2` | Cartes, champs, tuiles (toujours avec un trait `C.line`) |
| `C.lineStrong` | `#898A8D` | Traits, bordures, icônes inactives. **Jamais pour du texte** (3,4:1) |
| `C.ink` | `#0F2529` | Texte principal |
| `C.muted` | `#5C5E62` | Texte secondaire (6,3:1 sur blanc) |
| `C.leaf` | `#0E5F6B` | Liens, icônes actives sur fond clair |
| `C.rel[A–D]` | — | Badges de fiabilité, toujours avec la lettre et le libellé |

Contraste minimum : 4,5:1 pour le texte, 3:1 pour les icônes et les traits utiles.

## Typographie

Plus Jakarta Sans, intégrée à l'app (5 graisses, licence OFL) : de vrais gras, et la police fonctionne hors ligne.

| Style | Taille / interligne | Graisse | Usage |
|---|---|---|---|
| `T.display` | 30 / 34 | 800 | Titres d'accueil sur photo |
| `T.title` | 24 / 30 | 700 | Titre de page (connexion, article) |
| `T.heading` | 17 / 24 | 600 | Titre de l'en-tête, titres de section |
| `T.body` | 15 / 22 | 500 | Texte courant |
| `T.bodyStrong` | 15 / 20 | 600 | Libellés de ligne, noms |
| `T.bodyS` | 13 / 18 | 500 | Texte secondaire (taille minimale de lecture) |
| `T.label` / `T.caption` | 13 / 12 | 600 | Étiquettes, barre de navigation, badges |
| `T.button` | 16 / 20 | 700 | Boutons |
| `T.amount` | 17 / 22 | 700 | Montants en liste (chiffres tabulaires) |

Les montants utilisent toujours des chiffres tabulaires, et la devise s'affiche à 60 % de la taille du montant (`BigAmount`).

## Formes et espacements

- **Rayons (sobres) :** badges 6 · boutons et champs 10 · cartes 12 · feuilles du bas et cartes héros 16 · puces de filtre en pilule.
- **Marges :** 20 px sur les côtés de l'écran · 16 px dans les cartes · 12 px entre les cartes d'une liste · 24 px entre les sections.
- **Zones tactiles :** 44 × 44 px minimum. Hauteur des boutons et des champs : 56 px.

## Composants

- **Bouton (`Btn`) :** un seul bouton principal par écran, en bas, à portée de pouce. `forest` sur fond clair, `accent` sur fond sombre. Il existe aussi `outline` (secondaire), `ghost` (action tertiaire) et `danger` (suppression). Un bouton désactivé passe à 50 % d'opacité, et un bouton en cours d'action affiche un indicateur à la place du texte.
- **En-tête (`TopBar`) :** 56 px, chevron de retour à gauche, titre centré (`T.heading`), une action facultative à droite. Une croix à la place du chevron pour les écrans modaux.
- **Barre de navigation :** fond blanc, coins hauts arrondis (16), 5 entrées avec icône et libellé. L'onglet actif est en couleur de marque avec une icône pleine. « Comparer » ouvre le simulateur.
- **Champ :** fond `surface`, sans bordure au repos, bordure `forest` de 2 px au focus, `danger` en erreur. Libellé ou indication toujours visibles.
- **Carte (`AppCard`) :** fond `surface`, trait `line`, rayon 12.
- **Logo d’opérateur (`Logo`) :** logo réel quand il existe (MTN, Orange, Moov Money, Wave, Celtiis), initiales sinon. Utilisé dans les listes, les résultats et les puces de choix de réseau.
- **Puce (`Pill`) :** filtres et choix. Pleine `forest` quand elle est sélectionnée.

## Mouvement

| Moment | Durée | Courbe |
|---|---|---|
| Appui (réduction à 0,97) | 160 ms | — |
| Changement d'état (onglet, puce) | 300 ms | `motionCurve` |
| Entrée d'écran, cascade de blocs (fondu + montée de 14 px, +60 ms par bloc) | 500 ms | `motionCurve` |
| Reflet du squelette | 1 500 ms, en boucle | linéaire |

**Chargements :** squelette (`SkeletonCards`, `Bone`, `Shimmer`) à la forme du contenu attendu, jamais de rond qui tourne seul au centre d'un écran. Toutes les animations s'arrêtent si le téléphone demande de réduire les animations.

## Règles UX

- Un écran = une tâche, une action principale.
- Toute liste a un état vide qui explique quoi faire, avec un bouton.
- Toute erreur dit ce qui s'est passé et comment s'en sortir.
- Pas de texte sous 13 px, pas d'information portée par la couleur seule : la fiabilité est un badge avec lettre et libellé.
- Les actions irréversibles (suppression du compte) demandent une confirmation.
- Lecteurs d'écran : chaque icône seule a un libellé, chaque titre est marqué comme titre.
