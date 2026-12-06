# Design system RDPFlex

> Document de référence de la direction artistique du site. Tout nouvel écran (configurateur, tunnel, espace client, admin, emails, vidéos) réutilise ce qui est décrit ici. Un composant ajouté plus tard est documenté dans ce fichier au moment où il est créé.
>
> État : relevé du code au 6 octobre 2026 (phase 0). Source des valeurs : `src/app/globals.css`, `src/lib/motion.ts`, `src/components/**`.

## 1. Origine et caractère

Le site est une reproduction en code d'un modèle Framer (« Fluxframe », voir `README.md`), adapté à RDPFlex et traduit en français. Les valeurs (tailles, couleurs, courbes, ressorts) ont été relevées sur le modèle puis vérifiées image par image.

Le caractère visuel tient en six règles, à respecter sur tout nouvel écran :

1. **Angles droits.** Aucun coin arrondi sur les cartes, boutons, champs ou panneaux. Seuls des points décoratifs et l'icône « + » de la FAQ sont ronds.
2. **Filets fins.** Les séparations sont des traits de 0,5 px (`#e1e1e1`), souvent dessinés en `::after` pour ne pas modifier la taille des boîtes. Une seule ombre portée existe sur tout le site.
3. **Clair avec des bandeaux sombres.** Fond presque blanc, texte presque noir. Le noir bleuté (`night`) est réservé aux boutons principaux, au bandeau final et au pied de page. Il n'y a pas de mode sombre.
4. **Deux familles de texte.** Geist en graisse légère (300) pour les titres et le texte courant ; Geist Mono en majuscules pour les boutons et les étiquettes.
5. **Un accent bleu-violet discret.** `periwinkle`, `navy`, `badge` et `lilac` servent aux accents, aux états sélectionnés et aux illustrations. Ils ne remplissent jamais de grandes surfaces.
6. **Ornements « techniques ».** Coins en équerre (`Brackets`), bordures en pointillés qui défilent, grille hachurée en fond, colonne centrale encadrée par deux filets verticaux.

## 2. Stack front

| Élément | Version | Rôle |
| --- | --- | --- |
| Next.js (App Router, Turbopack) | 16.3.5 | Rendu, routes, Server Actions |
| React | 19.3 | — |
| TypeScript | 5.9, `strict: true` | — |
| Tailwind CSS | 4.3 (`@tailwindcss/postcss`) | Tokens dans un bloc `@theme`, presets typo en `@utility` |
| Framer Motion | 13.4 | Toutes les animations d'interface |
| Polices | auto-hébergées dans `public/fonts` | Geist et Geist Mono (police variable), Satoshi 500 via `next/font/local`, Inter 400 |
| Icônes | `src/components/icons` | Jeu « Phosphor », 24 px, trait 1,5, généré depuis le modèle |

Il n'y a pas de bibliothèque de composants externe (pas de shadcn/ui ni Radix). Tous les composants sont écrits à la main dans `src/components/ui`.

## 3. Tokens

### 3.1 Couleurs

Définies dans `@theme` (`src/app/globals.css`), donc disponibles en classes Tailwind (`text-ink`, `bg-surface`, `border-line`…).

**Neutres et texte**

| Token | Valeur | Usage |
| --- | --- | --- |
| `ink` | `#19191b` | Texte principal, titres |
| `ink-90` | `#19191be6` | Survol du bouton principal (`SubmitButton`) |
| `ink-80` | `#19191bcc` | Libellés de champs, légendes de groupes |
| `ink-50` | `#19191b80` | Légendes, textes secondaires courts ⚠️ contraste insuffisant (voir §8) |
| `muted` | `#38383d` | Paragraphes secondaires, descriptions |
| `canvas` | `#fafafa` | Fond de page, colonne centrale |
| `surface` | `#f7f7f7` | Cartes, barre de navigation après défilement, panneaux |
| `surface-2` | `#f8f9fa` | Fond des illustrations, survol des boutons secondaires |
| `surface-3` | `#f5f5f5` | Pastille de statut neutre |
| `line` | `#e1e1e1` | Filets, bordures de cartes et de champs |
| `line-soft` | `#e5e5e8` | Bordures des cartes bento « surface-2 », cadre de l'indicateur d'onglet |
| `grey-50` | `#80808080` | Pointillés, bordure au survol d'une option |
| `grey-20` | `#80808033` | Filets sur fond sombre |

**Sombres**

| Token | Valeur | Usage |
| --- | --- | --- |
| `night` | `#070a11` | Bouton principal, bandeau CTA, pied de page, en-tête du document d'accès |
| `night-2` | `#0f0f0f` | Traits du menu burger, remplissage du logo sur fond sombre |
| `white-70` | `#ffffffb3` | Texte secondaire sur fond sombre |

**Accents**

| Token | Valeur | Usage |
| --- | --- | --- |
| `badge` | `#131386` | Icônes d'accent (avantages, coche du bandeau), « + » de la FAQ, marqueur d'étape, messages d'erreur de formulaire |
| `navy` | `#0d0d59` | Titres des cartes bento, liens texte soulignés |
| `navy-80` / `navy-50` | `#0d0d59cc` / `#0d0d5980` | Descriptions bento, 404 |
| `periwinkle` | `#7a7aeb` | Accent principal : anneau de focus, état actif, texte des badges |
| `periwinkle-50` | `#7a7aeb80` | Puces de séparation de la hero, pointillés |
| `blue-70` | `#9191f3` | Globe du bandeau CTA (valeur recopiée en dur dans `CTA.tsx`) |
| `blue-60` | `#9e9ef0` | Défini mais non utilisé |
| `lilac` | `#d2d2f9` | Sélection de texte, barres des illustrations |
| `lilac-soft` | `#f1f1fd` | Fond des badges et des messages d'information |

**Couleurs sémantiques (hors tokens, recopiées en dur)**

| Rôle | Fond | Texte | Où |
| --- | --- | --- | --- |
| Succès / actif | `lilac-soft` | `periwinkle` | `src/lib/format.ts`, page commande |
| Avertissement | `#fff4e5` | `#b26a00` | `src/lib/format.ts` (« Expire bientôt ») |
| Erreur / suspendu | `#fdecec` | `#b42318` | `src/lib/format.ts`, page commande (paiement annulé) |

Elles doivent devenir des tokens (`success-*`, `warning-*`, `danger-*`) dès la phase 1, car l'espace client et l'admin en auront besoin partout.

**Dégradés et masques.** Il n'y a pas de dégradé de marque. Les dégradés présents sont techniques : fondu des bords du défilant (`mask: linear-gradient(to right, transparent, #000 18%, #000 82%, transparent)`), fondu radial sous le visuel de la hero, reflet de la carte « Performances ». Les formes (globe, grille isométrique) sont des SVG utilisés comme masques et remplis par une couleur (`MaskImage`).

**Modes.** Clair uniquement. `themeColor` vaut `#fafafa`. Les zones sombres sont des sections, pas un thème.

### 3.2 Typographie

Racine : `html { font-size: 87.5% }` (1 rem = 14 px), recopié du modèle. Les tailles sont donc exprimées en px dans les presets, et l'unité d'espacement Tailwind est fixée à 4 px.

| Police | Fichier | Usage |
| --- | --- | --- |
| Geist (100–900) | `geist-latin(-ext).woff2` | Tout le texte |
| Geist Mono (100–900) | `geist-mono-latin(-ext).woff2` | Boutons, étiquettes, défilant, identifiants techniques |
| Satoshi 500 | `satoshi-500.woff2` | Logo uniquement |
| Inter 400 | `inter-400-latin.woff2` | Liens et mentions du pied de page |

Presets (`@utility` dans `globals.css`, employés comme classes) :

| Classe | Police / graisse | Taille mobile → tablette → bureau | Interligne / approche | Usage |
| --- | --- | --- | --- | --- |
| `type-display` | Geist 300 | 48 → 58 (≥ 810) → 72 (≥ 1300) | 1 / −0,03 em | Titre H1 de la hero |
| `type-heading` | Geist 300 | 28 → 38 → 40 | 1 / −0,03 em | Titres de section (H2), prix |
| `type-lead` | Geist 300 | 14 → 18 | 1,4 / −0,02 em | Chapeaux de section |
| `type-title` | Geist 400 | 18 → 22 → 24 | 1,4 / −0,02 em | Noms d'offres, titres d'étapes, titres de cartes |
| `type-card-title` | Geist 300 | 18 | 1,4 / −0,02 em | Titres de cartes (non adaptatif) |
| `type-quote` | Geist 400 | 16 → 17 | 1,4 / −0,02 em | Points clés |
| `type-body-15` | Geist 300 | 15 | 1,4 / −0,01 em | Texte de champ, valeurs mises en avant |
| `type-body` | Geist 300 | 14 | 1,3 / −0,01 em | Texte courant |
| `type-nav` | Geist 400 | 14 | 1,3 / −0,01 em | Navigation, onglets |
| `type-caption` | Geist 300 | 12 | 1,2 / −0,01 em | Légendes |
| `type-caption-regular` | Geist 400 | 12 | 1,2 / −0,01 em | Libellés de champs, badges |
| `type-label` | Geist Mono 300, MAJUSCULES | 12 | 1,4 / −0,02 em | Étiquettes, numéros d'étape |
| `type-mono-12` | Geist Mono 300 | 12 | 1,4 / −0,02 em | Défilant d'annonces |
| `type-button` | Geist Mono 300, MAJUSCULES | 14 | 1,4 / −0,02 em | Tous les boutons |
| `type-footer-link` | Inter 400 | 15 | 1,6 / −0,02 em | Liens du pied de page |
| `type-legal` | Inter 400 | 12 | 1,3 / −0,01 em | Copyright |
| `type-wordmark` | Satoshi 500 | 18 | 1,3 / −0,34 px | Nom « RdpFlex » du logo |

Les titres sont centrés et équilibrés (`text-wrap: balance`). La graisse 300 est la norme ; la 400 marque un titre ou un élément actif (question ouverte de la FAQ).

### 3.3 Grille, points de rupture et espacements

| Élément | Valeur |
| --- | --- |
| Points de rupture | téléphone < 810 px ≤ `md` < 1200 px ≤ `lg` ; `xl` = 1300 px (taille du H1 seulement) |
| Unité d'espacement | 4 px (`--spacing: 4px`), donc `p-6` = 24 px |
| Colonne de contenu | `max-w-[1200px]` ; sections de texte 640–810 px ; formulaires 420–720 px |
| Gouttières latérales des sections | 12 / 20 / 32 px (`px-3 md:px-5 lg:px-8`) |
| Haut de section | 140 px (`pt-[140px]`) ; écart titre → contenu 48 px (`gap-12`) |
| Espacement entre cartes | 10 px (`gap-2.5`) |
| Rembourrage des cartes | 22–25 px (bento, avantages), 24–32 px (formulaires `p-6`/`p-8`) |
| Hauteur de barre de navigation | 70 px (60 px réservés dans le flux) |

La page est une colonne centrale `canvas` bordée de deux filets verticaux (`frame-x`), posée sur un fond hachuré (`bg-lines`, opacité 10 %).

### 3.4 Bordures, rayons, ombres

| Élément | Valeur |
| --- | --- |
| Filet standard | 0,5 px `line`, en `border-[0.5px]` ou via `::after` (technique Framer) |
| Bordure de carte | 1 px `line` en `::after` (bento, avantages) |
| Pointillés animés | `DashedBorder` : trait 1 px, tiret 5/5 ou 10/5, `grey-50` ou `line` |
| Équerres de coin | `Brackets` : 8 px (trait 2) ou 5 px (trait 1), gris 50 % ou blanc |
| Rayon | 0 partout. `rounded-full` seulement pour les puces de 3 px et l'icône de la FAQ |
| Ombre | Une seule : `0 25px 50px rgba(0,0,0,0.25)` derrière le visuel de la hero |
| Anneau de focus | `outline: 1px solid periwinkle`, décalage 2 px (`:focus-visible` global) |

### 3.5 Mouvement

**Courbes** (`src/lib/motion.ts`) :

| Nom | Courbe | Usage |
| --- | --- | --- |
| `ease.outExpo` | `cubic-bezier(0.16, 1, 0.3, 1)` | **Courbe signature** : toutes les apparitions, texte, navigation |
| `ease.inOut` | `cubic-bezier(0.44, 0, 0.56, 1)` | Boucles, trajets de curseur, pulsations |
| `ease.snappy` | `cubic-bezier(0.67, 0.12, 0.07, 0.98)` | Échange des cubes (carte bento 1) |
| `ease.linear` | linéaire | Défilants et pointillés uniquement |

**Ressorts** :

| Nom | Réglage | Usage |
| --- | --- | --- |
| `spring.reveal` | raideur 400, amortissement 80 | Apparition des sections au défilement |
| `spring.button` | 500 / 60 | Boutons, accordéon FAQ |
| `spring.tab` | 600 / 50 | Indicateur glissant des onglets de période |
| `spring.bar` | 600 / 50, masse 0,1 | Repli du bandeau d'annonces |
| `spring.soft` | durée 0,4 s, rebond 0,2 | Défilement vertical des prix |
| `spring.card` | durée 0,8 s, rebond 0,1 | Cartes d'étapes sur téléphone |
| `spring.visual` | durée 1,3 s, rebond 0,1, délai 0,2 s | Illustrations des cartes bento |

**Apparitions** : fondu + montée de 50, 80 ou 100 px (`reveal.fadeUp50/80/100`) ou fondu + échelle 0,95 (`reveal.fadeScale`), déclenchés une fois à l'entrée dans l'écran (`Reveal`). Le titre de la hero apparaît ligne par ligne (`TextReveal` : montée de 35 px, 1,75 s, décalage de 0,075 s par ligne). Les boutons de la hero suivent à 0,6 et 0,7 s, le visuel à 1 s sur 2,75 s.

**Interactions** : bouton → fond qui change et libellé qui roule vers le haut (ressort 500/60), équerres qui se referment et pointillés qui accélèrent (2 s → 0,5 s) sur le bouton secondaire. Liens → soulignement qui apparaît en 400 ms. Options sélectionnables → bordure `ink`, fond `surface`.

**Animations d'ambiance** : défilant à 20 px/s (bandeau « inclus ») avec fondu des bords ; pointillés qui défilent (`dash-march`) ; globe du CTA qui tourne en 44 s ; pulsations et curseurs en boucle dans les cartes bento ; scintillement en canvas (carte « Performances ») ; cartes d'étapes empilées qui passent à l'échelle 0,97 au défilement.

**Mouvement réduit** : une règle CSS globale ramène les animations CSS à 0,01 ms. Côté Framer Motion, seuls `Marquee` et `Process` lisent `useReducedMotion`. `Reveal`, `TextReveal`, les cartes bento et le header ne le font pas encore (voir §8).

**Personnalité de mouvement** (grille de la skill *motion design*) : hybride **Premium / Corporate**. Les entrées sont longues et amorties, sans dépassement visible : rebond ≤ 0,2, fort amortissement, décélération en `outExpo`. Les retours d'interaction sont courts et fermes. Une couche d'ambiance tourne en permanence, lente et linéaire, sur des éléments décoratifs (pointillés, défilant, globe). C'est la grammaire que les vidéos Remotion doivent reprendre :

| Constante | Valeur à réutiliser |
| --- | --- |
| Courbe signature | `cubic-bezier(0.16, 1, 0.3, 1)` (expo out) pour 80 % des mouvements |
| Palette de durées | rapide ≈ 0,4 s (bascules d'interface) · standard ≈ 0,8–1,3 s (cartes, illustrations) · lente ≈ 1,75–2,75 s (grandes entrées) |
| Entrée type | fondu + montée de 35 à 100 px, sans dépassement |
| Décalages | 0,075 s par ligne de texte, 0,1 s par carte (budget total < 0,5 s) |
| Ambiance | pointillés qui défilent, équerres, pulsations lentes, rotation à 44 s par tour |
| Interdits | rebonds marqués, rotations rapides, couleurs saturées hors palette, ombres multiples |

## 4. Composants

### 4.1 Actions

**`Button`** (`src/components/ui/Button.tsx`) — lien d'appel à l'action (`<a>` animé). Ce n'est jamais un `<button>` : pour un formulaire, utiliser `SubmitButton`.

| Prop | Valeurs | Défaut |
| --- | --- | --- |
| `variant` | `primary` (fond `night`, texte blanc) · `secondary` (fond blanc, pointillés `line` animés, équerres au survol) · `ghost` (sans cadre) | `primary` |
| `size` | `desktop` (18 × 32 px) · `small` / `phone` (14 × 20 px) · `large` (12 × 32 px) | `desktop` |
| `href`, `newTab`, `onClick`, `className`, `style` | — | — |

États : repos et survol (fond `rgb(7,10,17)` → `rgba(25,25,27,0.9)`, libellé qui roule). Il n'existe ni état désactivé ni état de chargement. Le libellé doit être une chaîne courte en majuscules (le preset `type-button` s'en charge).

**`SubmitButton`** (`src/components/ui/SubmitButton.tsx`) — vrai `<button type="submit">` lié à `useFormStatus`. Variantes `primary` (fond `night`) et `secondary` (filet `line`, fond blanc). Prend toute la largeur par défaut. En attente, il affiche `pendingLabel` et passe en opacité 60 %. Il n'a ni libellé roulant ni pointillés : c'est la version sobre de `Button`, à aligner visuellement en phase 2.

### 4.2 Saisie

**`Field`** (`src/components/ui/Field.tsx`) — `<label>` englobant un `<input>`. Libellé `type-caption-regular ink-80` au-dessus ; champ blanc, filet `line` de 0,5 px, texte `type-body-15`, padding 16 × 12 px. Au focus, la bordure passe en `periwinkle`. Il manque l'état d'erreur et le texte d'aide, et il n'existe pas encore de `select`, de case à cocher ni de `textarea` dans ce style.

**Carte d'option sélectionnable** (motif répété dans `Configurator.tsx`, pas encore extrait) — `<button aria-pressed>` avec filet 0,5 px. Au repos : `border-line bg-white`, survol `border-grey-50`. Sélectionnée : `border-ink bg-surface`. Contenu : valeur en `type-body-15`, détail en `type-caption ink-50`.

**Sélecteur segmenté** — deux formes existent :
- `BillingToggle` (`Pricing.tsx`) : `role="radiogroup"` avec un indicateur blanc à équerres qui glisse (ressort `tab`). C'est la forme « vitrine ».
- Bascule de mode du configurateur : deux boutons pleine largeur, l'actif en `bg-night text-white`. C'est la forme « application ».

### 4.3 Conteneurs

| Composant | Fichier | Description |
| --- | --- | --- |
| `Section` / `SectionHeading` | `ui/Section.tsx` | Section de page : gouttières, colonne encadrée `frame-x`, 140 px en haut ; titre `type-heading` et chapeau `type-lead` centrés |
| `SiteShell` | `layout/SiteShell.tsx` | Fond hachuré, `Header`, `main`, bandeau `CTA` (masquable avec `hideCta`), `Footer` |
| `BentoCard` / `CardHeading` / `SquareDetails` | `features/BentoCard.tsx` | Carte `surface` (ou `surface-2`), padding 25 px, filet 1 px ; titre `navy` et indicateur à 4 cases |
| Carte d'avantage | `sections/Capabilities.tsx` (`PrincipleCard`) | `surface`, padding 22 px, icône `badge`, titre `type-lead` |
| Carte d'offre | `sections/Pricing.tsx` (`PlanCard`) | 580 px de haut, prix roulant, liste à coches, bouton ; l'offre mise en avant est blanche avec équerres et bouton `primary` |
| Panneau de formulaire | `auth/*Form.tsx`, page commande | `border-[0.5px] border-line bg-surface p-6/p-8` |
| Document d'accès | `access/AccessDocument.tsx` | Carte blanche imprimable : en-tête `night`, lignes copiables, pied `surface` |

### 4.4 Affichage

| Élément | Où | Style |
| --- | --- | --- |
| Badge | `PlanCard` (« Recommandé »), document d'accès | `bg-lilac-soft text-periwinkle type-caption-regular px-2 py-1`, pointillés `rgb(224,224,251)` sur l'offre |
| Pastille de statut RDP | `rdpStatusTone()` dans `lib/format.ts` | fond + texte selon le statut (succès / avertissement / erreur / neutre) |
| Ligne libellé–valeur | `Row` / `SummaryRow` (dupliqués) | `dt type-body muted` à gauche, `dd type-body ink` à droite, filet entre les lignes |
| Message d'information | page commande | `bg-lilac-soft`, filet, icône `check` en `periwinkle` |
| Message d'erreur | page commande | `bg-[#fdecec] text-[#b42318]` |
| Bouton « Copier » | `AccessDocument` (`CopyButton`) | `type-caption`, filet, retour « Copié ✓ » pendant 1,5 s |
| Accordéon | `sections/FAQ.tsx` | Une seule réponse ouverte ; question 300 → 400 ; « + » qui pivote (ressort `button`) ; `aria-expanded` / `aria-controls` |
| Défilant | `ui/Marquee.tsx` | Défilement continu, pause possible au survol, respecte le mouvement réduit |
| Révélations | `ui/Reveal.tsx`, `ui/TextReveal.tsx` | Voir §3.5 |

### 4.5 Ornements

| Composant | Rôle |
| --- | --- |
| `Brackets` | Quatre équerres de coin (tailles `m`/`s`, tons `grey`/`white`, option `bordered`) |
| `DashedBorder` | Bordure SVG en pointillés qui défilent (vitesse réglable par `--dash-speed`) |
| `DashPath` | Tracé SVG dont les tirets parcourent le chemin |
| `MaskImage` | Forme SVG monochrome remplie par une couleur (globe, grille isométrique) |
| `.bg-lines` | Hachures de fond (`bg-lines.svg`, 31,5 px) |
| `frame-x` | Filets verticaux de la colonne centrale |

### 4.6 Navigation et marque

| Composant | Description |
| --- | --- |
| `Logo` | Deux écrans qui se chevauchent (appareil local + serveur distant) et le mot « RdpFlex » en Satoshi ; tons `black` / `white` |
| `Header` | Barre fixe de 70 px. Après la hero, elle devient grise pleine largeur et un filet se dessine depuis la gauche. Liens au centre, bouton « Obtenir mon RDP ». Menu burger sous 1200 px. Aucun lien « Se connecter » n'est affiché, alors que `headerCtas.login` existe dans les données |
| `MobileMenu` | Liens qui glissent en décalé (1,4 s, `outExpo`, +0,05 s par lien), bouton pleine largeur |
| `NavItem` | Lien texte avec soulignement au survol |
| `Footer` | Bandeau `night` : logo, accroche, liens (Inter 15), copyright |

### 4.7 Icônes

`Icon name=… size=24 strokeWidth=1.5`, couleur héritée (`currentColor`). Jeu actuel : `selectionPlus`, `lightning`, `speedometer`, `chat`, `stackSimple`, `usersThree`, `cubeFocus`, `lockKey`, `sliders`, `check`, `github`, `x`, `linkedin`. Les icônes manquantes (horloge, carte, copie, téléchargement, redémarrage, alerte, globe, carte bancaire, portefeuille, moniteur, etc.) doivent être ajoutées dans le même style Phosphor « regular » à trait 1,5.

## 5. Motifs d'écran existants

| Motif | Exemple | À réutiliser pour |
| --- | --- | --- |
| Page « focus » | `/configurer`, `/commande/[id]` : `SiteShell hideCta`, `pt-[120px]`, colonne de 720 à 1100 px | Tunnel, suivi de livraison, guide |
| Colonne + panneau collant | Configurateur : `grid lg:grid-cols-[1fr_380px]`, récapitulatif `lg:sticky lg:top-[90px]` | Stepper avec récapitulatif de prix |
| Écran d'authentification | `(auth)/layout.tsx` : fond hachuré, logo, carte de 420 px centrée | Connexion, inscription, mot de passe oublié, 2FA |
| Document imprimable | `AccessDocument` : styles `@media print`, `print-color-adjust: exact` | Reçus |
| Page sombre | `/admin` (provisoire) : `bg-night text-white` | À ne pas généraliser : le back-office doit rester clair et dense (voir §9) |

## 6. Page d'accueil : sections et emplacements visuels

La page n'affiche **aucune photo ni capture d'écran réelle**. Les emplacements prévus pour des captures dans le modèle ont été remplacés par des illustrations abstraites en code. Ce sont eux que les vidéos de la section 10 du cahier des charges remplaceront.

| Ordre | Section (ancre) | Composant | Visuel actuel | Remplacement proposé |
| --- | --- | --- | --- | --- |
| 1 | Hero (`#hero`) | `Hero` + `HeroVisual` | Panneau abstrait façon tableau de bord, incliné (rotation −5°, inclinaison 10°), fondu radial, ombre | **Vidéo 1 « Hero »** |
| 2 | Inclus (sans ancre) | `TrustedBy` | Défilant de textes avec coches | Aucun (texte) |
| 3 | Fonctionnalités (`#features`) | `Features` (4 cartes bento) | Cubes animés, graphique avec scintillement, globe à arcs, curseurs | À conserver en animation dans la page (déjà légères et vectorielles), sauf avis contraire de Chris |
| 4 | Points clés (sans ancre) | `KeyFeatures` | Icônes | Aucun |
| 5 | Comment ça marche (`#process`) | `Process` + `ProcessVisual` | 4 cartes empilées (phase 2), illustrations SVG « choisir / configurer / payer / se connecter » | **Vidéo 2** découpée en 4 étapes |
| 6 | Avantages (`#capabilities`) | `Capabilities` | Icônes | Aucun |
| 7 | Tarifs (`#pricing`) | `Pricing` | — | Bouton « Configurer mon RDP » à ajouter ; **vidéo 3 « Configurateur »** possible en tête de `/configurer` |
| 7 | Localisations (`#locations`, phase 2) | `Locations` | Villes lues en base, groupées par région | **Vidéo 4** (carte) au-dessus de la liste |
| 8 | FAQ (`#faq`) | `FAQ` | — | Aucun |
| 9 | Bandeau final | `CTA` | Globe filaire `blue-70` qui tourne | À conserver (ambiance) |
| — | Pied de page | `Footer` | — | Liens légaux à ajouter |

Autres emplacements prévus : `/guide` (vidéo 5), espace client ou section dédiée (vidéo 6), section « En coulisses » (vidéo 7).

## 7. Pages existantes

| Route | État |
| --- | --- |
| `/` | Accueil complet ; offres lues en base (`force-dynamic`) |
| `/configurer` | Configurateur sur une seule page (offre ou sur mesure, localisation, période), récapitulatif collant |
| `/commande/[id]` | Récapitulatif, bouton de paiement, accès une fois payé |
| `/acces/[token]` | Document d'accès imprimable (identifiants en clair) |
| `/connexion`, `/inscription` | Formulaires e-mail + mot de passe |
| `/espace` | Page d'accueil provisoire de l'espace client |
| `/admin` | Page provisoire du back-office (fond sombre) |
| 404 | Grille isométrique et plaque « 404 » animées |

## 8. Audit

### Synthèse

**Composants et motifs relevés :** ≈ 35 · **Points relevés :** 14 · **Note : 72/100.** Le système est cohérent et précis (tokens et presets typo complets, mouvement centralisé). Ses manques sont ceux d'un site vitrine : peu de composants d'application, pas d'états d'erreur ni de couleurs sémantiques, quelques motifs dupliqués.

### Cohérence des noms

| Point | Où | Recommandation |
| --- | --- | --- |
| Nom de marque écrit « RdpFlex » (logo, métadonnées) et « RDPFlex » (e-mails, document d'accès, admin) | `data/site.ts`, `lib/email-templates.ts`, pages | Choisir une seule graphie (question à Chris) et la lire depuis `site.name` |
| `badge` désigne une couleur, alors que « badge » est aussi un composant | `@theme` | Renommer en `accent-deep` (ou similaire) lors de l'extraction du composant `Badge` |
| `blue-60` / `blue-70` ne suivent pas la famille `periwinkle` / `lilac` | `@theme` | Les renommer ; supprimer `blue-60` (inutilisé) ; utiliser le token dans `CTA.tsx` |
| `Row` et `SummaryRow` sont deux copies du même motif | `commande/[id]/page.tsx`, `Configurator.tsx` | Extraire `KeyValueRow` dans `ui/` |
| Libellés de statut et couleurs dans `lib/format.ts` | — | Composant `StatusBadge` + tokens sémantiques |

### Couverture des tokens

| Catégorie | Définis | Valeurs en dur relevées |
| --- | --- | --- |
| Couleurs | 26 tokens | 18 hex distincts dans 13 fichiers et ≈ 25 `rgb()/rgba()`. La plupart sont dans les illustrations SVG (`HeroVisual`, `ProcessVisual`, cartes bento) et dans les e-mails (`lib/email-templates.ts`, inévitable en HTML d'e-mail mais à alimenter depuis un module de tokens partagé). Hors illustrations : les 3 couleurs sémantiques et 2 valeurs de `Button` |
| Espacements | unité 4 px | ≈ 515 valeurs arbitraires Tailwind (`[...]`), héritées de la reproduction au pixel près ; acceptables dans les sections existantes, à éviter dans les nouveaux écrans |
| Typographie | 17 presets | Quelques tailles en dur (`text-[16px]` dans la FAQ et le menu, `text-[15px]` mono dans le document d'accès, `text-[11px]`) |
| Rayons / ombres | implicites | 1 ombre en dur ; pas de token |

### Complétude des composants

| Composant | États | Variantes | Doc | Note |
| --- | --- | --- | --- | --- |
| `Button` | ⚠️ pas de désactivé ni de chargement | ✅ 3 × 4 | ✅ ce document | 7/10 |
| `SubmitButton` | ✅ chargement, désactivé | ⚠️ pas d'animation de survol | ✅ | 7/10 |
| `Field` | ⚠️ pas d'erreur, d'aide ni d'état désactivé visible | ❌ pas de select, case à cocher, textarea | ✅ | 5/10 |
| Carte d'option | ✅ sélection, survol | — | ⚠️ non extraite | 5/10 |
| Badge / statut | ⚠️ couleurs en dur | ⚠️ | ⚠️ non extraits | 4/10 |
| Accordéon FAQ | ✅ | — | ✅ | 8/10 |
| `Section`, `Reveal`, `Marquee`, ornements | ✅ | ✅ | ✅ | 9/10 |
| Modale, toast, tableau, pagination, onglets d'application, stepper, compte à rebours | ❌ n'existent pas | — | — | 0/10 |

### Accessibilité

| Point | Détail | Action |
| --- | --- | --- |
| Contraste `ink-50` | Gris à 50 % sur `#fafafa` ≈ 3,3:1, sous le minimum de 4,5:1 pour le texte de 12–14 px (légendes, prix secondaires, réassurances de la hero) | Remplacer par un gris plein ≥ 4,5:1 (par exemple `#6b6b70`, ≈ 5:1 sur `#fafafa`) pour le texte ; garder `ink-50` pour les placeholders et la décoration |
| Contraste `periwinkle` sur `lilac-soft` | ≈ 3,2:1 sur les badges en 12 px | Assombrir le texte des badges (par exemple `badge`/`navy`) ou agrandir le texte |
| ARIA interdits | Lighthouse relève 4 `aria-label` posés sur des `<p>`/`<div>` sans rôle (sous-titre de la hero, prix roulants) | Utiliser un texte masqué visuellement (`sr-only`) plutôt qu'un `aria-label` |
| Mouvement réduit | `Reveal`, `TextReveal`, cartes bento, header ne lisent pas `prefers-reduced-motion` (seules les animations CSS sont coupées globalement) | Brancher `useReducedMotion` dans ces composants (exigé par le cahier des charges) |
| Lien « Se connecter » absent | Le client ne trouve pas son espace depuis l'en-tête | L'ajouter (phase 1) |
| Image sans dimensions | `cursor.svg` dans la carte « Collaboration » | Ajouter `width`/`height` |

### Actions prioritaires

1. **Tokens sémantiques et texte secondaire accessible** : `success`, `warning`, `danger`, `info` et un gris de texte conforme. Toutes les pages d'application en dépendent.
2. **Extraire les composants d'application** : `Badge`/`StatusBadge`, `OptionCard`, `KeyValueRow`, `Select`, `Checkbox`, `Textarea`, états d'erreur de `Field`, `Stepper`, `Notice`, `Table`, `Modal`/`ConfirmDialog`, `Toast`, `Countdown`, `CopyField`.
3. **Module de tokens partagé** (`src/design/tokens.ts`) relu par les e-mails (React Email) et les vidéos (Remotion), avec un test qui vérifie qu'il reste aligné sur `globals.css`.
4. **Mouvement réduit** dans tous les composants Framer Motion.

## 9. Règles pour les nouveaux écrans

- Toujours partir des presets `type-*` et des tokens. Pas de nouvelle couleur sans l'ajouter ici.
- Angles droits, filets de 0,5 px, pas d'ombre. La hiérarchie vient des fonds (`canvas` → `surface` → blanc) et des filets.
- Boutons : `type-button` (mono, majuscules). Un seul bouton `primary` par zone d'action.
- Espace client : même coquille que le site (`SiteShell` sans `CTA`, ou une variante avec barre latérale), densité moyenne.
- Back-office : **clair**, plus dense (`type-body`/`type-caption`, tableaux à filets). Le noir est réservé à la barre de navigation latérale. La page sombre provisoire actuelle ne sert pas de modèle.
- Formulaires : libellé au-dessus, aide sous le champ, erreur en `danger` avec `aria-describedby`, focus `periwinkle`.
- Mouvement : `outExpo` et les ressorts de `lib/motion.ts` uniquement ; entrées de 0,4 s maximum dans les écrans d'application (les longues révélations restent réservées au site vitrine) ; `useReducedMotion` obligatoire.
- Textes visibles par le client : en français, regroupés hors des composants (`src/data/` aujourd'hui, catalogue de messages i18n à partir de la phase 2) pour préparer l'anglais.

## 10. Composants ajoutés depuis la phase 0

### Phase 1

**Tokens ajoutés** (`globals.css` et `src/design/tokens.ts`, alignement vérifié par `src/design/tokens.test.ts`) :

| Token | Valeur | Contraste | Usage |
| --- | --- | --- | --- |
| `subtle` | `#66666b` | ≈ 5,5:1 sur `canvas` | Texte secondaire des nouveaux écrans (remplace `ink-50` pour le texte) |
| `success-bg` / `success-fg` | `#eef7f1` / `#1d6b3c` | ≈ 6:1 | Succès, état actif |
| `warning-bg` / `warning-fg` | `#fff4e5` / `#8a4b00` | ≈ 6,3:1 | Avertissement, données d'exemple |
| `danger-bg` / `danger-fg` | `#fdecec` / `#b42318` | ≈ 5,8:1 | Erreur, vente à perte, compte suspendu |
| `info-bg` / `info-fg` | `#f1f1fd` / `#2b2b9e` | ≈ 9,6:1 | Information, badge « Recommandé » (remplace `periwinkle` sur `lilac-soft`) |

**Correctif CSS** : la règle globale `a { color: inherit; text-decoration: none }` est passée dans `@layer base`. Hors couche, elle l'emportait sur les utilitaires Tailwind v4 (`text-*`, `underline`) posés sur les liens. Aucun changement visuel sur le site vitrine (ses liens portaient déjà la couleur héritée).

**Composants d'interface** (`src/components/ui`) :

| Composant | Variantes / états | Accessibilité |
| --- | --- | --- |
| `Field` (mis à jour) | `hint`, `error` (bordure `danger-fg`), désactivé | `label for`, `aria-invalid`, `aria-describedby` vers l'aide ou l'erreur |
| `Textarea` | mêmes états que `Field` | idem |
| `Select` | liste native + chevron SVG, `hint`, `error` | idem |
| `Checkbox` | coche SVG affichée par `peer-checked`, `hint` | input natif, focus `periwinkle` |
| `SubmitButton` (mis à jour) | `primary`, `secondary`, `danger` ; `pending` forcé possible | `aria-busy` pendant l'envoi |
| `Notice` | `info`, `success`, `warning`, `danger`, titre optionnel | `role="alert"` (danger, warning) ou `status` |
| `StatusBadge` | `neutral`, `success`, `warning`, `danger`, `info` | toujours un libellé texte, jamais la couleur seule |

**Comptes** (`src/components/auth`) : `AuthCard` (panneau des écrans de compte), formulaires connexion, inscription, mot de passe oublié, réinitialisation, 2FA, `LogoutButton`, `VerifyEmailNotice`. Les erreurs de Better Auth sont traduites par `useAuthError`.

**Back-office** (`src/components/admin`) :

| Composant | Rôle |
| --- | --- |
| `AdminShell` + `AdminNav` | Barre latérale `night` (lien actif : fond `white/10` + filet `periwinkle`), contenu `canvas` ; menu repliable sous 1200 px |
| `PageHeader` | Titre `type-heading`, description, actions à droite |
| `Table`, `Th`, `Td`, `EmptyRow` | Tableau dense à filets, défilement horizontal sur mobile ; chiffres en `tabular-nums` |
| `StatTile` | Tuile de chiffre clé (skill dataviz : libellé en phrase, valeur en chiffres proportionnels) |
| `adminButton`, `AdminLink`, `ToggleForm` | Boutons compacts (mono 12 px) ; bascule en un clic vers une Server Action |
| `FormSection`, `FieldGrid`, `FormFeedback`, `useActionForm` | Mise en page des formulaires ; envoi sans réinitialisation automatique de React 19 (la saisie est conservée en cas d'erreur) |
| `TwoFactorSetup` | Activation TOTP : mot de passe, QR code, clé, codes de secours, vérification |

**E-mails** (`src/emails`) : `EmailLayout` (bandeau `night`, carte blanche à filet, bouton mono en majuscules), `AccountLinkEmail` (vérification, réinitialisation). Couleurs lues dans `src/design/tokens.ts`.

### Phase 2

**Composants d'interface** (`src/components/ui`) :

| Composant | Rôle | Accessibilité |
| --- | --- | --- |
| `OptionCard` | Carte sélectionnable du tunnel (offre, ville, durée, version de Windows). Sélectionnée : filet `ink`, fond `surface`, carré `night` en haut à droite | Vrai bouton radio natif (flèches du clavier, lecteurs d'écran) ; anneau de focus `periwinkle` via `has-[input:focus-visible]` |
| `Checkbox` (mis à jour) | Libellé enrichi (liens vers les CGV) et message d'erreur | `aria-invalid`, `aria-describedby` |
| `Flag` | Drapeau de pays (utilitaire `flag`) : sous-ensemble Twemoji de 78 Ko auto-hébergé, téléchargé seulement si la page affiche un drapeau, car Windows n'a pas de drapeaux émoji. Attribution CC BY 4.0 sur les pages légales | Décoratif (`aria-hidden`) : le nom du pays est toujours écrit à côté |

**Tunnel de commande** (`src/components/funnel`) :

| Composant | Rôle |
| --- | --- |
| `Stepper` | Fil des étapes (6 dans le tunnel, 7 sur la page commande) : marqueurs carrés mono (`01`…`06`), étape courante en `night`, étapes passées cliquables pour revenir en arrière, `aria-current="step"` |
| `SummaryPanel` | Récapitulatif de prix toujours visible : panneau collant `surface` à droite sur ordinateur, barre fixe en bas sur mobile (bouton « Détails » dépliable) ; total annoncé aux lecteurs d'écran (`aria-live`) |
| `FunnelLiveProvider` | Partage la durée choisie entre l'étape 3 et le récapitulatif (mise à jour immédiate du prix et de la date de fin) |
| `ConfigurationStep`, `CityStep`, `DurationStep`, `AccountAuth`, `AccountDetails` | Étapes 1 à 4 ; boutons « Continuer » (`SubmitButton`) à droite, « Retour » en lien à gauche |
| `QuoteCountdown` | « Prix garanti jusqu'à 14 h 32 (encore 12 min) » ; rafraîchit la page à l'expiration |
| Sélecteur de devise | Deux liens segmentés EUR/USD (actif en `night`), avec la mention de l'USDC |

**Site vitrine** : `BracketToggle` (ex-sélecteur de période des Tarifs, désormais générique pour les durées et la devise), section `Locations` (cartes par région, badge `info` « Dès 1 jour »), illustrations « Payer » et « Se connecter » de la section en 4 étapes (provisoires, remplacées par la vidéo en phase 8), `LegalPage` (bandeau `warning` « Modèle à faire valider par un juriste »).

**Mouvement** : `Reveal` et `TextReveal` respectent désormais `prefers-reduced-motion`. L'état initial est identique côté serveur et navigateur (aucun écart d'hydratation), mais l'animation est instantanée. `TextReveal` expose le texte complet aux lecteurs d'écran via un `sr-only` (fin de l'`aria-label` interdit sur un paragraphe).

### Phase 3

**Page de paiement simulée** (`src/app/paiement-simule/[session]`) : n'existe qu'avec `PAYMENTS_MODE=mock`, pour tester le tunnel complet sans clés Stripe. Bandeau `warning` en mono majuscules « Mode test · paiement simulé · aucun débit réel » sur toute la largeur. Deux colonnes sur ordinateur (montant en `type-display` à gauche, scénarios dans un panneau blanc à filet à droite), une seule sur mobile. Scénarios en boutons pleine largeur : action principale en `night`, les autres en contour `line`, désactivés à 50 % d'opacité (USDC hors USD). Textes non traduits : page de test, jamais montrée en production.

**Récapitulatif de commande** (mis à jour) :

| Élément | Rôle |
| --- | --- |
| `Stepper` | 7 étapes sur la page commande (ajout de « Livraison ») : étape 5 au devis, 6 pendant le paiement, 7 après |
| `Notice` d'état | `info` « Paiement en cours » (lien « Reprendre le paiement »), `success` « Paiement confirmé », `warning` remboursement, `danger` erreurs renvoyées par le serveur (`?erreur=`) |
| `AutoRefresh` | Recharge la page toutes les 3 s pendant 3 min au plus, tant que le paiement attend sa confirmation par webhook. Aucune animation : seul le contenu change |
| Ligne « Paiement » | « Payé le … par carte bancaire / en USDC » ; le total devient « Total payé » |

**Back-office** (`src/components/admin`) :

| Composant | Rôle |
| --- | --- |
| `OrderStatusBadge`, `PaymentStatusBadge` | Statut de commande ou de paiement en `StatusBadge` : `success` paiement réussi ou serveur actif, `info` étapes en cours (dont « Payée », qui attend la livraison), `warning` à surveiller (suspendue, remboursé en partie), `danger` échec ou litige, `neutral` le reste. Libellé français toujours écrit |
| `RefundForm` | Montant facultatif (vide = remboursement total, reste remboursable en aide), motif obligatoire, case de confirmation « irréversible », bouton `danger` |
| Pages `/admin/orders` | Liste dense (référence en lien mono, montant en `tabular-nums`, filtre de statut) et fiche commande : 3 tuiles (statut, configuration, prix · coût · marge), tableau des paiements, chronologie (transitions en paires de badges `de → vers`) |

**E-mails** : `OrderReceivedEmail` (confirmation de paiement au client, même gabarit `EmailLayout`) et `AdminAlertEmail` (alerte interne : litige, anomalie de montant).

### Phase 4

**Suivi de livraison** (`src/components/order/DeliveryTracker.tsx`) : liste verticale de 5 étapes (paiement confirmé, création du serveur, configuration de Windows, test de la connexion, RDP prêt). Mêmes marqueurs carrés mono que le `Stepper` : étape faite = coche sur fond blanc à filet `ink`, étape en cours = carré `night` entouré d'un halo `periwinkle` qui « respire » (`motion-safe:animate-pulse`, rien si l'utilisateur réduit les animations), étape à venir = filet `line`, texte `subtle`. Fil vertical `ink` entre les étapes faites, `line` ensuite. Une ligne d'aide sous l'étape en cours. Section en `aria-live="polite"` : les lecteurs d'écran annoncent la progression. La page se recharge seule (`AutoRefresh`, 4 s, 1 h au plus).

**États de la page commande** (`Notice`) : `success` « Votre RDP est prêt » (adresse IP et identifiant en mono, liens vers l'espace et le guide), `danger` livraison impossible, `warning` RDP suspendu, `info` RDP supprimé. Une bascule vers un autre fournisseur est expliquée sans le nommer (« une autre infrastructure, toujours à Paris »).

**E-mails** : un gabarit unique `TransactionalEmail` (`src/emails/OrderEmails.tsx`) remplace les gabarits par e-mail : titre, paragraphes, tableau de détails (valeurs techniques en mono), étapes numérotées dans des carrés mono `01`…, notes colorées (`info`, `warning`, `danger`, `success` : fond `*-bg`, filet gauche `*-fg`), bouton `night`, lien secondaire. Les contenus sont construits par `src/emails/builders.tsx` (rendus dans les tests, aucun nom de fournisseur).

**Back-office** : fiche commande enrichie (tableau des tentatives de livraison avec badge de statut serveur, journal des appels API dépliable avec `details`), page `/admin/simulation` (hors production) avec boutons d'horloge `adminButton.secondary` et retour à l'heure réelle en `primary`, groupe de navigation « Tests ».

### Phase 6

**Espace client** (`src/app/(app)/espace`, `src/components/account`) : en-tête compact `surface` à filet bas (logo, « Commander un RDP » en `primary`, déconnexion), onglets `AccountNav` en `type-nav` soulignés d'un filet `night` sur l'onglet courant (`aria-current="page"`, défilement horizontal sur mobile), fond hachuré du site.

| Composant | Rôle |
| --- | --- |
| Carte RDP (tableau de bord) | Panneau blanc à filet : nom en `type-title`, badge de statut client (`success` actif, `warning` suspendu, `info` en livraison, `neutral` terminé), ville avec drapeau, configuration, fin de location et `Countdown` |
| `Countdown` | « Expire dans 29 j 21 h », chiffres tabulaires, mis à jour toutes les 30 s ; suit l'horloge de la plateforme (simulée hors production) |
| `CopyButton` | Lien souligné « Copier » qui devient « Copié » 2 s (annoncé aux lecteurs d'écran) |
| `RevealPassword` | Points masqués + lien « Afficher le mot de passe » → champ du mot de passe du compte → valeur en mono avec « Copier » et « Masquer » |
| `RebootButton` | Bouton secondaire avec confirmation native, résultat en `Notice` |
| `RenewalForm` | Durées en `OptionCard` (prix en `type-title`, nouvelle date de fin en légende), bouton « Payer … » qui suit la sélection |
| Formulaires du compte | Panneaux à deux colonnes (titre à gauche, champs à droite, 480 px max) |

**Valeurs techniques** (adresse IP, port, identifiant, mot de passe) toujours en `font-mono`.

**Guide de connexion** (`/guide`) : en-tête `type-display`, encadré « Ce qu'il vous faut » avec sommaire à droite, une section par plateforme séparée par un filet, étapes numérotées dans des carrés mono `01`… (même marqueur que le suivi de livraison et les e-mails), encadré `warning` pour les usages interdits.

**Reçus PDF** (`src/lib/receipt-pdf.ts`) : A4, Helvetica, encre sur blanc, filets gris clair, aucun aplat de couleur.

**En-tête du site** : connecté, « Se connecter » devient « Mon espace » (lu après l'hydratation, les pages restent statiques).

### Phase 7

**Back-office complet** : mêmes primitives que les phases 1 à 4 (`PageHeader`, `Table`, `StatTile`, `StatusBadge`, `FormSection`, `adminButton`).

| Élément | Règle |
| --- | --- |
| Liste « À traiter » (tableau de bord) | Une ligne cliquable par alerte : badge `danger` « Urgent », `warning` « À surveiller » ou `info`, titre, détail en légende à droite |
| Barre de filtres | Grille de champs natifs à filet (`select`, `date`, `search`) au-dessus du tableau, boutons « Filtrer » (`primary`) et « Réinitialiser » ; export CSV en `secondary` dans l'en-tête |
| Cartes d'action RDP | Panneaux blancs à filet en grille de 2 : titre, conséquence en légende, champs (motif, jours), case de confirmation pour les actions sensibles, bouton `danger` pour la suppression |
| Fiche client | 4 tuiles de chiffres, deux panneaux (compte, notes internes), tableaux commandes et paiements, panneau de blocage en bas |
| Signalements et support | Une carte par élément : badge d'état, métadonnées en légende, texte, décision à droite ; les éléments traités restent visibles 24 h avec leur nouvel état |
| Aperçu des e-mails | Liste des modèles à gauche (élément courant en `surface`), objet et pièce jointe au-dessus d'un `iframe` isolé (`sandbox`) |

**Formulaire public d'abus** (`/signaler-un-abus`) : page `SiteShell` étroite (640 px), panneau blanc à filet, champ piège invisible pour les robots.

### Phase 8

**Vidéos motion design** (`apps/videos`, Remotion) : 8 compositions sur une scène de 1600 × 900 (paysage 1920 × 1080 pour le site, vertical 1080 × 1920 pour les réseaux). Même langage que le site : fond `canvas` hachuré (ou `night` pour « En coulisses »), panneaux blancs à filet et ombre douce unique, libellés mono en majuscules, boutons `night`, marqueurs d'étapes carrés `01`…, accents `periwinkle`, carte du monde sobre (terres `surface-3`, graticule `line`, villes en carrés). Courbe expo-out, aucun rebond, ambiance lente (pointillés qui défilent). Détails et commandes : `apps/videos/README.md`.

**`LoopVideo`** (`src/components/ui/LoopVideo.tsx`) : vidéo muette en boucle au format 16:9 (`autoplay muted loop playsinline`). L'affiche est une image optimisée par Next.js (AVIF/WebP à la largeur affichée, `sizes` propre à chaque emplacement) posée sous la vidéo : c'est elle qui s'affiche d'abord. La vidéo ne se télécharge qu'à l'approche de l'écran (`IntersectionObserver`, marge 200 px) et, en haut de page, après le chargement complet ; pause hors écran. Avec `prefers-reduced-motion`, l'affiche seule (avec texte alternatif). Toujours posée dans un cadre à filet `line` 0,5 px. Libellé `aria-label` décrivant ce que montre la vidéo.

| Emplacement | Vidéo |
| --- | --- |
| Accueil, en tête | `hero` (remplace le panneau incliné abstrait), cadre droit avec ombre douce |
| Comment ça marche | `process-1` à `process-4`, une par carte d'étape (remplacent les illustrations SVG) |
| En coulisses (nouvelle section, ancre `#coulisses`) | `behind`, sur fond `night` |
| Localisations | `locations`, au-dessus de la liste des villes |
| Tarifs | `configurator`, à gauche du bloc « Configurer mon RDP » |
| `/guide` | `guide-windows` (Windows), `guide-mobile` (macOS, iPhone, iPad) |
| Espace client vide | `space` |
