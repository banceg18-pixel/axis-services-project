# Analyse du site de référence

**URL analysée :** https://quad.medvi.org/home_a1_vs2 (« QUAD by MEDVi »)
**Date :** 13/10/2026
**Méthode :** inspection du DOM et des styles calculés (panneau navigateur), captures automatisées Playwright (Chromium 131) à 1440×900, 1024×768, 768×1024 et 390×844, échantillonnage des `transform`/`opacity` toutes les 150 px de défilement, échantillonnage temporel (50 ms) des interactions, lecture de `document.getAnimations()`.
**Captures :** `docs/reference-captures/` (desktop, mobile, tablette, interactions + scripts de capture réutilisables).

> Les captures contiennent des photos et marques appartenant à MEDVi. Elles servent uniquement à la comparaison interne et ne doivent pas être publiées. Aucune image, aucun logo ni aucun texte de MEDVi n'est réutilisé dans le code.

---

## 1. Structure générale

| Élément | Constat |
|---|---|
| Outil | **Framer** (`<meta name="generator" content="Framer 3280217">`), rendu React, animations Framer Motion (springs + tweens), effets « appear » pré-calculés en JSON. |
| Format | **Page longue unique** (landing). Les liens de navigation sont des ancres (`#science`, `#how-it-works`, `#testimonials`) avec défilement doux. Tous les CTA sortent vers un formulaire externe (`/intake-nwpck?flow=org`). Pas d'autres pages explorables (les liens légaux du pied de page pointent vers le domaine principal medvi.org). |
| Hauteur | 11 117 px à 1440 px ; 10 383 px à 1024 ; 11 750 px à 768 ; 11 987 px à 390. |
| Points de rupture | `min-width: 1200px` (desktop), `768–1199.98px` (tablette ; une seconde grille Framer utilise 810–1199.98), `max-width: 767.98px` (mobile). |
| Défilement | Natif (pas de Lenis / smooth scroll). |
| Polices | **Manrope** 300→900 (99 % des textes), **Inter** 400/500/700 (quelques micro-textes). Google Fonts « Gasoek One » chargée mais non utilisée. |
| Scripts tiers | CrazyEgg, GTM/GA4, Plausible, VWO (A/B test : le sous-titre du hero change d'une visite à l'autre), Stripe, script de tracking propriétaire. Aucun de ces éléments n'est à reproduire. |
| WebGL / canvas / vidéo | Aucun canvas. Une balise `<video>` vide. Tous les effets sont en DOM + `transform`/`opacity`/`filter`. |

## 2. Inventaire des sections (desktop 1440 × 900)

| # | Nom Framer | Y (px) | Hauteur | Rôle |
|---|---|---|---|---|
| 0 | `Navbar` (fixed, z 9) | 20 | 90 | Logo, 3 ancres, CTA pilule « GET STARTED ». |
| 1 | `Hero` | 0 | 900 | Photo plein cadre en duotone bleu nuit + liseré rouge, preuve sociale, H1 monumental, sous-titre, CTA blanc, produit (flacon) incliné à 13°. |
| 2 | `Lgoobar` | 900 | 204 | Sur-titre « GLOBALLY RECOGNIZED » + défilé infini de logos presse. |
| 3 | `About Us` | 1104 | 584 | Sur-titre, H2 centré 2 lignes (ligne 2 en bleu), paragraphe. |
| 4 | `Meet the Team` / `StackRotator` | 1687 | 800 | Énorme texte d'arrière-plan « Quad Stack » (304 px, blanc sur halo gris), **pile de 4 cartes** pivotées, flèches précédent/suivant, cartes **retournables en 3D**. |
| 5 | `Numbers` | 2487 | 429 | 3 statistiques (15 min / 4 / 36 hr) en couleurs différentes, compteurs animés. |
| 6 | `Programs` | 2916 | 1840 | H2 centré + 3 grandes cartes blanches alternées (texte à gauche/droite) dont l'objet 3D **déborde** de la carte avec une ombre colorée. |
| 7 | `Blog Item Container` | 4755 | 900 | Image plein cadre (zoom arrière piloté au scroll) + dégradé sombre + texte et CTA bleu. La navbar passe en thème sombre. |
| 8 | `Comaprison table` | 5655 | 1222 | H2 + carte « Old Way vs. The QUAD Way » contenant un **graphique de courbes en pointillés** animé + légende. |
| 9 | `Choose the plan` | 6877 | 319 | Sur-titre + H2 2 lignes + paragraphe. |
| 10 | `Price` | 7196 | 849 | Deux cartes accolées : composition produit (flacon qui déborde, parallax) + carte prix (badge, prix barré, liste, CTA). |
| 11 | `How It Works` + `Bento Container` | 8045 | 765 | Titre + 3 cartes colorées (bleu ciel, bleu, turquoise) avec ellipse décorative. |
| 12 | `Testimonials` (titre) | 8810 | 220 | Sur-titre + H2 2 lignes. |
| 13 | `Testimonials` (cartes) | 9031 | 800 | Texte géant d'arrière-plan « What Our Clients Say », **marquee** de cartes témoignages, bloc note. |
| 14 | `Text Section` | 9831 | 586 | CTA final centré. |
| 15 | `Footer Container` | 10416 | 701 | 3 « réassurances » en grille bordée, logo + pilules contact, mentions, liens légaux, badge. |

## 3. Caractéristiques visuelles par section

### Navbar
- Desktop : logo à x = 32 px, liens centrés (Manrope 500, 18/28.8), CTA 131×42, radius 999, fond `#2563EB`, ombre en couches bleu ciel (`rgba(49,171,232,.19) 0 5px 12px … 0 48px 29px`).
- Au-dessus du hero : fond transparent, texte blanc. Après le hero : barre `White Bar` 90 px, `rgba(255,255,255,.96)`, ombre `0 1px 10px rgba(0,0,0,.08)`, texte noir. Au-dessus de la section image sombre (7) : la barre blanche disparaît et le texte redevient blanc → **thème de la navbar piloté par la section sous-jacente**.
- Tablette / mobile : logo + bouton rond bleu (≈ 32 px) avec icône menu.

### Hero
- Fond `rgb(10,49,68)` + photo traitée en duotone (bleu nuit / rouge), hauteur 100vh (900).
- Bloc texte aligné à gauche à x = 64 : note (14 px), mention pays (12 px italique 300), sur-titre H1 (11 px, 600, +0.66 px, capitales), **H1 70,4 px / 77,4, graisse 800, interlettrage −5,6 px (−8 %)**, accroche 18 px 700 + 18 px 400, CTA blanc 318×64 radius 999 avec pastille bleue et flèche ↗.
- Produit détouré à droite (x ≈ 975–1115), incliné de 13°.

### Logos presse
- Sur-titre gris clair (`#c1c8d9`-ish), logos gris foncé monochromes, espacement ≈ 148 px, bordure basse 1 px.

### « Ready Faster » + StackRotator
- Sur-titre 14 px gris-bleu, H2 **72 px / 86,4, 800, −3,6 px**, 2e ligne bleue `#2563EB`, paragraphe 16 px `#666`.
- Halo radial `radial-gradient(50% 50%, rgba(193,200,217,.5), transparent)` de 1425 px de diamètre derrière la pile.
- Texte d'arrière-plan « Quad / Stack » 304 px, 800, −12 px, blanc.
- Cartes : 417×582 (carte produit) et 503×640 (cartes photo), radius 24, ombre `0 3px 10px rgba(75,80,94,.1)`. Position de repos : carte 1 sans rotation, carte 2 −9°, carte 3 +9°, carte 4 `scale(.9)`.
- Flèches : cercles 56 px gris translucides à x = 340 et x = 1044.
- Carte produit : logo « QUAD™ », flacon incliné −7°, 4 étiquettes d'ingrédients reliées par des filets, motif moléculaire en filigrane, titre « Complete Stack ».
- Cartes photo : photo plein cadre, titre 40 px blanc, sous-titre 24 px, phrase 14 px, bouton « + » 64 px avec texte circulaire « See the Science ».
- Verso : logo, illustration de molécule, trois rubriques (INGREDIENT / MECHANISM / BENEFIT) en 10–18 px, bouton fermer ×.

### Numbers
- 3 colonnes ; valeurs 80–110 px, 800, interlettrage −6 %. Couleurs : turquoise `rgb(20,184,184)`, bleu `#2563EB`, bleu foncé `#1E40AF`. Libellés 14 px capitales gris-bleu.
- Deux couches de texte superposées (noire + colorée) : le chiffre coloré est révélé par-dessus.

### Programs (cartes d'arguments)
- H2 72 px centré, mot clé en bleu.
- Cartes blanches 870×411, radius 32, alternance texte gauche / droite. Titre 40 px 800 −1,2 px, paragraphe 16/27,2 `#666`, liste à puces ✓ violettes.
- Objet illustratif (≈ 270 px) qui **sort de la carte**, accompagné d'une ombre colorée floue (`Image A Shadow`, rotation 96°).
- Icône ↗ en haut à droite de chaque carte.

### Image plein cadre
- 900 px, photo sensuelle, `Gradient` `linear-gradient(rgba(50,58,79,0), rgb(50,58,79))` à 80 %.
- Sur-titre 14 px 800 capitales, H2 64–72 px blanc, paragraphe 16 px, CTA bleu 210×64 avec pastille blanche.

### Comparaison
- H2 2 lignes (« Why Settle » en bleu). Carte blanche 980×≈840 radius 24.
- Graphique 916×372 : axe temps (10M / 15M / 4HR / 36HR), courbes en pointillés (vert Vardenafil, bleu Sildenafil, violet Tadalafil), courbe pleine dégradée vert→bleu « QUAD 4-in-1 » avec aire violette ; pastilles d'étiquettes ; légende à droite (`QUAD block`, `other drugs`).

### Prix
- H2 « The Power of 4 Meds. / In 1 Dose. ».
- Carte gauche 434×585 radius 24, `radial-gradient(63% 63%, #fff 75%, rgba(242,242,250,.59))`, ombre `0 7px 16px rgba(0,0,0,.25)` : liste d'ingrédients avec icônes orange.
- Flacon 259×535 incliné −7° qui chevauche les deux cartes (parallax).
- Carte droite : nom + badge « MOST POPULAR », « Starting at », prix 56 px bleu, prix barré, remise turquoise, liste ✓, CTA, mention risque.

### How it works
- 3 cartes 422×356 radius 32 : `#31ABE8`, `#2563EB`, `#14B8B8`, texte blanc, grande ellipse claire décorative.

### Témoignages
- Texte d'arrière-plan « What Our Clients Say » ≈ 260 px gris très clair.
- Cartes blanches 334 px, avatar rond 64 px, étoiles, titre 14 px 600, citation 14 px `#666`. Défilement continu.
- Bloc note centré (étoiles + « Excellent 4.5 out of 5 »).

### CTA final + Footer
- H2 2 lignes centré, paragraphe, CTA bleu 210×64 avec halo.
- 3 « featured items » 475×86 bordés 1 px gris, icône + texte 16 px.
- Pilules contact 48 px radius 64 fond `#FAFAFA`, textes légaux 14 px `#666`, séparateur, liens légaux 12 px séparés par des filets verticaux.

## 4. Dimensions et espacements mesurés (1440)

- Marge latérale du contenu : **64 px** (hero, CTA, footer 48 px).
- Conteneurs centrés : 870 px (cartes d'arguments), 980 px (comparaison), 880 px (blocs de texte), 1297 px (bento).
- Espacement vertical entre sections : ≈ 120–160 px.
- Rayons : 24 (cartes produit/prix/graphique), 32 (cartes d'arguments, bento), 64 (pilules), 999 (boutons).
- Échelle typographique desktop : 11 / 12 / 14 / 16 / 18 / 24 / 40 / 56 / 70–72 / 80–110 / 260–304 px.
- Interlettrage des titres : −5 % (72 px → −3,6 px), −8 % (hero), −3 % (40 px).
- Mobile (390) : H1 54,4 px (−4,35 px), H2 48 px (−2,4 px), H3 30 px ; marges 16 px ; cartes en pleine largeur moins 16–32 px.
- Tablette (768) : H1 91 px, H2 64 px, H3 40 px ; marges 40 px.

## 5. Animations et déclencheurs (synthèse — détail dans `interaction-inventory.md`)

| Animation | Déclencheur | Paramètres mesurés |
|---|---|---|
| Apparition navbar / blocs hero | Chargement | `opacity .001→1`, `y ±20→0`, durée 1 s, délai 0,4 s ou 1,2 s, `cubic-bezier(.2,0,.2,1)` ; flacon : rotation 0→13°. |
| Révélation du H1 mot par mot | Chargement | Chaque mot passe de flou + transparent à net, en cascade (~1,3 s → 3 s). Sur-titre lettre par lettre. Étoiles remplies progressivement. |
| Défilé logos | Boucle | `translateX(0 → −4392px)` linéaire en 73,2 s (≈ 60 px/s), infini. |
| Texte d'arrière-plan « Quad Stack » | Scroll (lié) | `translateY` de −300 à +300 px, ratio ≈ 1/3 de la distance scrollée, borné. |
| Flacon de la carte produit | Scroll (lié + lissé) | `translateY` 0 → −24 → 0 px. |
| Rotation de la pile | Clic flèche | Ressort ≈ 950 ms : la carte avant glisse de +250 px et pivote jusqu'à 7,5°, passe derrière à ≈ 300 ms, les autres se décalent puis reprennent −9° / +9° / `scale .9`. |
| Retournement de carte | Clic « + » / × | `rotateY 0 → 180°`, perspective 1200 px, ressort avec dépassement ≈ 11,5° (≈ 1,1 s). |
| Statistiques | Entrée dans le viewport | Colonnes : `opacity 0→1` depuis `(−80, 80)`, `(0, 80)`, `(80, 80)` px, ressort ; compteur 0 → valeur. |
| Images des cartes d'arguments | Scroll (lié + lissé) | `translateY` 0 → 40 px pendant la traversée. |
| Image plein cadre | Scroll (lié) | `scale 1.3 → 1` et `translateY 0 → 300 px` pendant la traversée (zoom arrière + parallax). |
| Thème navbar | Scroll | Barre blanche visible hors hero ; masquée sur la section image sombre. |
| Graphique | Entrée dans le viewport | Courbes tracées successivement, puis bloc légende `translateY 150 → 0` + opacité. |
| Flacon carte prix | Scroll (lié) | `translateY −88 → +11 px`. |
| Bento | Entrée dans le viewport | Chaque carte vient d'un coin (`±40, ±40 px`) vers 0. |
| Marquee témoignages | Boucle | Défilement horizontal continu des cartes (×3 duplications). |
| Footer | Entrée dans le viewport | Éléments `translateY 60 → 0` + opacité, en cascade. |
| Survols | Hover | CTA : pastille / fond passent au bleu ciel `#31ABE8`, ombre conservée. Liens nav : texte bleu ciel. |

## 6. Interactions observées

- Ancres de navigation avec défilement doux (« Science » → `#science`, y ≈ 1504).
- Flèches précédent / suivant de la pile (boutons `<button>` 56 px).
- Bouton « + / See the Science » qui retourne la carte ; bouton × qui la remet à l'endroit.
- Menu mobile : bouton rond bleu → panneau déroulant translucide sombre (flou d'arrière-plan) en haut à droite, 4 liens (dont « Get Started » en bleu ciel), icône × ; le contenu reste visible derrière.
- Barre CTA collante en bas d'écran **sur mobile uniquement** (prix « Starting at $114/mo » + bouton bleu pleine hauteur).
- Témoignages : marquee automatique sur desktop, **carrousel avec points de pagination** sur mobile.
- Tous les CTA mènent au même formulaire externe.

## 7. Comportements responsive

| Zone | Desktop ≥ 1200 | Tablette 768–1199 | Mobile < 768 |
|---|---|---|---|
| Navbar | Liens + CTA | Logo + bouton menu | Logo + bouton menu + barre CTA collante en bas |
| Hero | Texte gauche, produit droite | H1 91 px, produit à droite plus petit | Texte en haut, produits en bas, H1 54 px |
| Pile de cartes | Flèches latérales | Idem, cartes centrées | Cartes réduites, flèches sur la carte |
| Statistiques | 3 colonnes | 3 colonnes | Empilées verticalement |
| Cartes d'arguments | Alternées gauche/droite | Idem resserré | Image au-dessus, texte dessous |
| Graphique | Légende à droite | Légende à droite | Légende sous le graphique |
| Prix | 2 cartes côte à côte | 2 cartes | Empilées, flacon à droite de la carte prix |
| Bento | 3 colonnes | 1 pleine largeur + 2 | Empilées |
| Témoignages | Marquee | Marquee | Carrousel + points |
| Footer | Ligne | Colonnes | Empilé, liens en liste |

## 8. Ressources et technologies identifiées

- Framer (React + Framer Motion), images servies par `framerusercontent.com` en WebP/AVIF avec `srcset`.
- Manrope + Inter (Google Fonts auto-hébergées par Framer).
- Images : photos de couples (licence probablement stock), rendus 3D d'objets (cerveau, steak, chronomètre), flacon détouré, molécules 3D, logos presse.
- Aucune vidéo active, aucun WebGL, aucune bibliothèque de scroll.

## 9. Éléments impossibles à inspecter ou volontairement non repris

- **Code source des composants Framer** (minifié / compilé) : les comportements ont été déduits par échantillonnage des styles, pas par lecture du code. Les constantes de ressort exactes (raideur/amortissement) sont estimées à partir des courbes mesurées.
- **Formulaire d'évaluation** (`/intake-…`) : hors périmètre (tunnel médical propriétaire).
- **Pages légales** : hébergées sur un autre domaine, non pertinentes.
- **Variantes A/B (VWO)** : le sous-titre du hero varie ; seule la structure est retenue.
- **Images et marques** (photos, logos presse, flacon QUAD, Trustpilot, LegitScript) : propriété de tiers, **non reproduites**. La reproduction de référence utilise des visuels neutres.
- **Promesses médicales et chiffres** (50 000 clients, 4,5/5, prix) : non transposables à Kingsman.

## 10. Décisions nécessaires pour une reproduction fidèle

1. Reproduire les **mécaniques** (pile rotative + retournement 3D, compteurs, parallax de texte géant, zoom arrière de l'image plein cadre, navbar à thème dynamique, graphique animé, marquee, bento d'entrée par les coins, barre CTA mobile) avec des paramètres calés sur les mesures ci-dessus.
2. Garder le **défilement natif** (pas de Lenis), comme la référence.
3. Reprendre la **grille typographique** : titres monumentaux à interlettrage très serré (−5 % à −8 %), mot clé de couleur sur la 2e ligne.
4. Conserver les **rythmes** : sombre (hero) → clair → sombre (image plein cadre) → clair → CTA → footer.
5. Remplacer les ressorts Framer par des équivalents GSAP (ease `back.out`/`expo.out`) réglés pour approcher les courbes mesurées.
6. Utiliser des visuels et des textes neutres pour la version de référence (route `/reference`, non indexée), afin de comparer la structure sans copier d'actifs protégés.
