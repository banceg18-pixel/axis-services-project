# Inventaire des interactions et animations

Légende des méthodes : **GSAP** = GSAP 3 + ScrollTrigger (scroll / timelines), **CSS** = transitions/keyframes CSS, **IO** = IntersectionObserver, **WebGL** = shader maison.
Toutes les animations respectent `prefers-reduced-motion: reduce` (état final affiché sans mouvement, cf. colonne « Réduit »).

## A. Référence (quad.medvi.org) → reproduction

| # | Élément | Déclencheur | Comportement mesuré | Résultat visuel | Reproduction envisagée | Réduit |
|---|---|---|---|---|---|---|
| R1 | Navbar (apparition) | Chargement | `opacity 0→1`, `y −20→0`, 1 s, délai 1,2 s, `cubic-bezier(.2,0,.2,1)` | La barre descend en douceur | GSAP `from` au montage | Visible d'emblée |
| R2 | Navbar (thème) | Scroll | Transparente/texte blanc sur hero ; barre blanche 96 % + ombre ensuite ; retour au thème sombre sur l'image plein cadre | La barre reste lisible sur fond clair ou sombre | `data-nav-theme` sur chaque section + ScrollTrigger (`onToggle`) qui met à jour un attribut sur la navbar ; transition CSS 300 ms | Changement sans fondu |
| R3 | Liens nav | Survol / focus | Texte → bleu ciel `#31ABE8` | Accent de couleur | CSS `:hover, :focus-visible` | Identique |
| R4 | Liens nav | Clic | Défilement doux vers l'ancre | Navigation intra-page | `scroll-behavior: smooth` + `scroll-margin-top` égal à la hauteur de la navbar | Saut direct |
| R5 | CTA pilule | Survol | Fond / pastille → bleu ciel ; flèche ↗ | Feedback immédiat | CSS 250 ms | Identique |
| R6 | Hero : blocs | Chargement | `opacity`, `y ±20`, 1 s, délais 0,4 / 1,2 s | Entrée échelonnée | GSAP timeline | Visible |
| R7 | Hero : H1 | Chargement | Mots : flou → net + opacité, cascade ≈ 0,12 s | Le titre « se met au point » | GSAP SplitText (mots), `filter: blur(12px)→0` | Visible |
| R8 | Hero : produit | Chargement | `rotate 0→13°`, `y −20→0`, opacité | Le produit s'incline en arrivant | GSAP | Statique incliné |
| R9 | Défilé logos | Boucle | `translateX` linéaire, 60 px/s, infini | Bandeau continu | CSS `@keyframes` sur une piste dupliquée (2×), `animation-play-state: paused` hors écran | Statique |
| R10 | Texte géant d'arrière-plan | Scroll lié | `translateY −300→+300 px`, ≈ 1/3 du scroll | Parallax lente derrière la pile | GSAP ScrollTrigger `scrub: true` | Statique |
| R11 | Pile de cartes : suivant / précédent | Clic flèche, ← → clavier, swipe tactile | Carte avant : `x → +250 px`, `rotate → 7,5°`, passe derrière à 300 ms ; les autres se décalent puis reprennent −9° / +9° / `scale .9` ; ≈ 950 ms | Les cartes se battent comme un jeu | Machine d'état React (ordre des cartes) + GSAP timeline (2 phases) ; `z-index` permuté au milieu | Changement instantané de l'ordre |
| R12 | Carte : retournement | Clic « + » / « × » | `rotateY 0→180°`, perspective 1200 px, dépassement ≈ 11° | Le verso scientifique apparaît | CSS 3D (`backface-visibility`) + GSAP `rotateY` ease `back.out(1.6)`, 1 s ; `aria-pressed`, focus déplacé | Bascule sans rotation |
| R13 | Flacon de la carte | Scroll lié lissé | `y 0 → −24 → 0` | Flottement subtil | GSAP `scrub: 0.8` | Statique |
| R14 | Statistiques | Entrée viewport | Colonnes depuis (−80,80) / (0,80) / (80,80), ressort ; compteur 0→N | Les chiffres « tombent en place » et comptent | GSAP ScrollTrigger `once` + tween d'un objet numérique (`snap`) | Valeurs finales |
| R15 | Cartes d'arguments : objet | Scroll lié lissé | `y 0→40 px` | L'objet dérive hors de la carte | GSAP `scrub` | Statique |
| R16 | Cartes d'arguments | Entrée viewport | (non mesuré : apparition standard Framer) | Montée + fondu | GSAP `y 40→0`, `opacity` | Visible |
| R17 | Image plein cadre | Scroll lié | `scale 1.3→1`, `y 0→300 px` | Zoom arrière cinématographique | GSAP `scrub` sur l'image (conteneur `overflow:hidden`) | Statique `scale 1` |
| R18 | Graphique comparatif | Entrée viewport | Courbes tracées successivement ; légende `y 150→0` | Le graphique se dessine | SVG `stroke-dashoffset` / masque + GSAP timeline | Graphique final |
| R19 | Flacon carte prix | Scroll lié | `y −88→+11 px` | Le produit glisse entre les deux cartes | GSAP `scrub` | Statique |
| R20 | Cartes prix | Entrée viewport | Gauche depuis (−80,80), droite depuis (0,80) | Entrée convergente | GSAP | Visible |
| R21 | Bento « 3 étapes » | Entrée viewport | Chaque carte depuis un coin (±40, ±40) | Assemblage | GSAP | Visible |
| R22 | Marquee témoignages | Boucle | Défilement horizontal continu, pause au survol | Mur de témoignages vivant | CSS `@keyframes` + `:hover` pause ; mobile : défilement horizontal natif `scroll-snap` + points | Statique, scroll manuel |
| R23 | Texte géant témoignages | Scroll lié | Parallax (comme R10) | Profondeur | GSAP `scrub` | Statique |
| R24 | Footer | Entrée viewport | `y 60→0` + opacité, cascade | Fermeture douce | GSAP | Visible |
| R25 | Menu mobile | Clic bouton rond | Panneau sombre translucide (blur) en haut à droite ; × pour fermer | Navigation compacte | `<dialog>`-like : bouton `aria-expanded`, panneau `role="menu"` non modal, Échap ferme, piège de focus léger, `backdrop-filter` | Sans transition |
| R26 | Barre CTA mobile | Toujours (mobile) | Collée en bas | CTA toujours accessible | `position: fixed` + `padding-bottom` du body + `env(safe-area-inset-bottom)` | Identique |

## B. Kingsman — animations et interactions originales

Le détail narratif (intention, histoire, états, technologie, mobile, performance, repli) de chaque animation majeure est dans `docs/art-direction.md §5`. Résumé :

| # | Élément | Déclencheur | Comportement | Résultat visuel | Méthode | Réduit |
|---|---|---|---|---|---|---|
| K1 | **Le Sceau** (intro) | Chargement | Le blason (lion couronné) se dessine en tracés orange, s'embrase, puis se rétracte vers le logo de la navbar pendant que le hero se dévoile | Ouverture « cérémonielle » liée à la marque | SVG `stroke-dashoffset` + GSAP timeline ; < 1,8 s ; ignorable (clic/scroll/touche) ; joué une fois par session | Pas d'intro |
| K2 | **Satin vivant** (hero) | Continu + curseur | Le satin noir de la photo ondule lentement ; un reflet orange suit le curseur | Le fond respire comme un tissu | Fragment shader WebGL (déplacement + lumière spéculaire), mis en pause hors écran / onglet caché | Photo fixe |
| K3 | **Sachet en lévitation** (hero) | Chargement + scroll + curseur | Le sachet détouré entre en tournant (rotation −12°→8°), flotte, suit légèrement le curseur (parallax 3 couches : satin / boîte / sachet) | Profondeur et présence produit | GSAP + `quickTo` | Statique |
| K4 | Titre hero | Chargement | Mots : flou → net (comme R7) ; mot « Kingsman » en serif italique orange avec soulignement qui se trace | Hiérarchie claire | GSAP SplitText | Visible |
| K5 | Bandeau « Energy · Healthy · Powerful » | Boucle | Défilement continu des valeurs de marque (remplace les logos presse, non disponibles) | Martèlement de la signature | CSS marquee (R9) | Statique |
| K6 | **Pile « Le Coffret »** | Clic / clavier / swipe | Même mécanique que R11/R12 ; recto = photos réelles du produit, verso = fiche (ingrédient / effet / usage) | Explorer le produit carte par carte | R11 + R12 | Instantané |
| K7 | Trame carbone | Scroll lié | Le texte géant « KINGS / MAN » est rempli d'une trame carbone diagonale qui glisse avec le scroll | Rappel de la boîte | CSS `background-clip:text` + GSAP `backgroundPosition` scrub | Statique |
| K8 | Statistiques | Entrée viewport | Comme R14 (30 min, 48 h, 100 %) | — | R14 | Valeurs finales |
| K9 | **Déchirure du sachet** (transition) | Scroll lié (section épinglée courte) | Les deux bords dentelés du sachet (motif zigzag) s'écartent et révèlent la section suivante ; le zigzag devient la bordure de la section | Transition narrative tirée d'un détail réel du produit | Masque SVG (`clip-path: polygon` zigzag) piloté par ScrollTrigger `scrub` | Bordure zigzag statique |
| K10 | Cartes d'arguments | Scroll | Objets = fragments du produit (sachet, boîte de profil, blason) qui débordent, parallax R15 | — | R15/R16 | Statique |
| K11 | Image plein cadre | Scroll lié | Zoom arrière R17 sur la boîte posée sur le satin | Respiration cinématographique | R17 | Statique |
| K12 | **Fenêtre d'action** (graphique) | Entrée viewport | Courbe « Kingsman » tracée en orange sur 48 h, repères 30 min / 1 h / 48 h | Explique la prise sans jargon | R18 | Final |
| K13 | Carte « Coffret » + prix | Scroll lié | La boîte (vue de profil) glisse entre les deux cartes (R19) | — | R19 | Statique |
| K14 | Bento 3 étapes | Entrée viewport | R21 ; cartes en matières du produit : carbone, orange, blanc sachet | — | R21 | Visible |
| K15 | Marquee avis | Boucle | R22 avec avis **d'exemple** clairement signalés | — | R22 | Statique |
| K16 | **Braises** (CTA final) | Entrée viewport + curseur | Particules orange issues de la silhouette du blason qui montent lentement derrière le CTA | Clôture chaleureuse | Canvas 2D (≤ 220 particules, désactivé hors écran) | Absent |
| K17 | Boutons WhatsApp / appel | Clic | Ouvre `https://wa.me/…` ou `tel:` | Commande directe | Liens natifs | — |
| K18 | Avertissement 18+ | Premier chargement | Bandeau discret non bloquant « Réservé aux adultes », mémorisé | Conformité | CSS + `localStorage` (try/catch) | Identique |
