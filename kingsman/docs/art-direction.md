# Direction artistique Kingsman

> Note de nom : le brief parlait de « KIXMAN » ; la marque réelle est **Kingsman** (Kingsman Candy). Tout le projet utilise « Kingsman ».

## 1. Inventaire des ressources fournies

| Fichier (dans `assets-src/provided/`) | Taille | Contenu | Usage retenu |
|---|---|---|---|
| `sachets-floating-dark-portrait.jpg` | 864×1080 | Deux sachets blancs « en lévitation » sur satin noir, l'un incliné ≈ 30° | **Hero** (panneau droit, ratio 0,8 idéal) + sachet détouré |
| `box-sachet-wide-dark.jpg` | 1080×720 | Coffret de face + sachet posé devant, satin noir | **Image plein cadre** (déchirure + zoom) ; carte de la pile |
| `box-sachet-closeup-dark.jpg` (+ `-bright`, retouche plus claire) | 1080×720 | Gros plan coffret en plongée + sachet | Carte de la pile |
| `box-angle-satin.jpg` | 1080×720 | Coffret de 3/4 sur satin gris, liseré orange très lumineux | Carte de la pile |
| `boxes-stack-white.jpg` | 1080×1080 | 4 coffrets + tas de sachets sur fond clair | Coffret détouré (vue de face) ; carte prix |
| `sachets-white-bg.jpg` | 1080×720 | Sachets blancs sur fond blanc-bleuté, profondeur de champ | Logo provisoire (extraction) ; section claire |
| `infographic-candy-ice.jpg` | 1280×1280 | Visuel marketing « Kingsman candy · ice · Bonbon du bonheur » | Source de contenu (alias, variante « ice ») — non affiché |
| `flyer-5-raisons.webp` | 1414×2000 | Flyer : posologie, précautions, avertissement, ingrédients, téléphones | Source de contenu — non affiché |
| `kingsman-candy-texte-client.docx` | — | Texte SEO/marketing du client | Source de contenu (voir réserves §7) |
| `mood-deer-night-NOT-USED.jpg` | 447×447 | Pochette d'album (cerf, phares, nuit) | **Non utilisée** (œuvre d'un tiers, sans lien produit). Lue comme une intention d'ambiance : nuit, lumière chaude, grain. |

Doublons reçus : les images 5–8 sont identiques à 1–4 (même empreinte MD5).
**Limite :** toutes les photos sont en 720–1280 px de large et fortement compressées (40–50 Ko). Elles ne sont jamais agrandies au-delà de leur taille native dans les variantes générées ; des originaux HD sont à demander.

## 2. Analyse des produits

| Critère | Coffret | Sachet (bonbon) |
|---|---|---|
| Forme / silhouette | Parallélépipède plat ≈ 1,6:1, arêtes nettes | « Oreiller » rectangulaire, deux bords **dentelés en zigzag**, 3 lignes de soudure verticales de chaque côté |
| Matière | Carton noir **texture carbone** (tissage diagonal), cadre **orange vif** | Film plastique **blanc brillant**, plis, reflets spéculaires |
| Couleurs mesurées | Noir carbone `#0C0C0C`–`#1C1A19` ; orange cadre `#C45A1C` (ombre) → `#F57A16` (lumière) | Blanc `#F3F6FC` ; impression orange-rouge `#D85541` |
| Logo | Lion de profil dans un écu, couronne à 5 pointes ; mot-symbole serif « Kingsman » souligné ; signature « Energy • Healthy • Powerful » | Identique, imprimé plus grand |
| Détails animables séparément | Cadre orange (ligne), écu, couronne, trame carbone | Bords zigzag, film (reflet), le sachet entier (rotation à plat uniquement) |
| Angles disponibles | Face, plongée, 3/4, tranche (logo vertical) | Face, incliné ≈ 30°, posé, en tas |
| Motifs graphiques dérivés | Trame carbone diagonale ; **cadre orange** ; écu | **Zigzag** du sertissage ; lignes de soudure ; brillance |
| Mise en scène photo | Satin noir, éclairage bas et latéral, ambiance nocturne et sensuelle | Fond noir (satin) ou fond blanc froid |

## 3. Direction retenue : « Noir Coffret, Blanc Sachet »

Le produit tient en deux matières qui s'opposent : **le coffret noir carbone** (la nuit, la puissance, l'écrin) et **le sachet blanc** (le bonbon, la légèreté, le geste). L'orange du cadre et du logo est la seule couleur, elle sert de braise.

Le site alterne donc deux mondes, exactement comme la référence alterne sombre et clair :

- **Monde Coffret** (sections sombres) : noir chaud, satin, trame carbone, lumière orange rasante. Hero, image plein cadre, CTA final, footer.
- **Monde Sachet** (sections claires) : blanc porcelaine légèrement froid (comme le fond des photos claires), ombres douces, orange en accent. Pile de cartes, arguments, rituel, prix, avis.
- **Passage de l'un à l'autre** : le **zigzag du sertissage** devient la bordure des sections. On « ouvre le sachet » pour passer d'un monde à l'autre.

Pourquoi pas « sportif », « futuriste » ou « minimaliste » ? Rien dans les visuels ne l'indique. Le lion couronné, l'écu et le nom renvoient à la royauté ; le satin et l'éclairage à l'intimité nocturne ; le carbone à la performance. La direction combine ces trois signaux, sans en inventer d'autres.

### Palette (tokens dans `src/styles/tokens.css`)

| Token | Valeur | Origine |
|---|---|---|
| `--k-night` | `#0B0A09` | fond des photos sombres |
| `--k-carbon` | `#161514` / `--k-carbon-2` `#1F1D1B` | coffret |
| `--k-ember` | `#F26A1B` | cadre orange (moyenne lumière/ombre) |
| `--k-ember-hot` | `#FF8A2A` | reflets du cadre éclairé (halo, survol) |
| `--k-ember-deep` | `#B8451A` | impression du logo ; texte orange sur fond clair (contraste AA) |
| `--k-porcelain` | `#F2F2F0` / `--k-porcelain-2` `#E6E7EA` | fond des photos claires, film du sachet |
| `--k-ink` | `#141210` | texte sur clair |
| `--k-cream` | `#F4EFE8` | texte sur sombre |

Contrastes calculés (WCAG 2.1) : `--k-ember` sur `--k-night` 6,5:1 ; `--k-ember-deep` sur `--k-porcelain` 4,8:1 ; `--k-cream` sur `--k-night` 17,3:1 ; `--k-ink` sur `--k-porcelain` 16,7:1. L'orange vif sur fond clair (2,7:1) est réservé aux très grands chiffres décoratifs doublés d'un libellé lisible. Le blanc sur orange ne fait que 3,1:1 : **les boutons orange portent un texte noir** (6,5:1).

### Typographie

- **Manrope 800**, interlettrage −5 % à −8 % : la grille monumentale de la référence est conservée pour les titres (fidélité).
- **Cormorant Garamond Italic 600** pour les mots-clés : remplace la 2e ligne colorée de la référence ; ce serif fait écho au mot-symbole « Kingsman » du logo.
- Manrope 500 pour le texte courant (16/27), capitales 600 +6 % pour les sur-titres.

## 4. Correspondance référence → Kingsman

| Référence | Kingsman | Ce qui change et pourquoi |
|---|---|---|
| Hero photo de couple + flacon incliné 13° | Satin noir **vivant** (WebGL) + sachets en lévitation (photo réelle) | Pas de photo de personnes fournie ; le satin est le décor de toutes les photos produit |
| Logos presse | Bandeau « Energy · Healthy · Powerful » + engagements du fabricant | Aucune parution presse connue → on n'en invente pas |
| Pile « Quad Stack » + verso moléculaire | Pile « Le Coffret » : carte produit + 3 photos réelles ; verso = fiche de l'actif | Même mécanique ; contenu réel |
| Texte géant blanc | « KINGS / MAN » en **trame carbone** | Matière du coffret |
| 3 statistiques | 30 min · 23 · 48 h (indications du fabricant, à valider) | Chiffres présents dans les documents client |
| Cartes d'arguments avec objets 3D | Cartes avec **produits détourés** qui débordent | Fragments réels du produit |
| Image plein cadre + zoom arrière | **Déchirure en zigzag** puis zoom arrière sur le coffret | Transition tirée du sertissage du sachet |
| Graphique comparatif de médicaments | **Frise du rituel** (prise → effet → fenêtre annoncée) | Une courbe d'efficacité sans données serait trompeuse |
| Prix 114 $/mois | Coffret « Prix sur demande » + WhatsApp | Prix inconnu ; commande par WhatsApp (numéros du flyer) |
| Bento bleu / bleu / turquoise | Bento **carbone / orange / blanc sachet** | Les trois matières du produit |
| Témoignages vérifiés + Trustpilot | Avis **d'exemple**, signalés comme tels | Aucun avis réel fourni |
| CTA final sur blanc | CTA final de nuit + **braises** issues de l'écu | Clôture dans le monde Coffret |

## 5. Narration des animations majeures

### K1 — Le Sceau (introduction)
1. **Intention** : ouvrir le site comme on ouvre le coffret.
2. **Histoire** : dans le noir, l'écu au lion s'allume ; le cadre orange du coffret se trace autour ; le cadre s'agrandit jusqu'aux bords de l'écran et « s'ouvre » sur le hero.
3. **État initial** : écran `--k-night`, rien d'autre.
4. **Étapes** : (0–0,5 s) écu : masque lumineux qui balaie de gauche à droite + opacité ; (0,3–0,9 s) rectangle orange tracé (`stroke-dashoffset`) autour de l'écu ; (0,9–1,5 s) le rectangle grandit jusqu'au viewport (`scale`), l'écu monte et rétrécit vers la position du logo, le voile noir s'efface.
5. **Déclencheur** : premier chargement de la session.
6. **Résultat final** : hero visible, la navbar et le H1 enchaînent leur propre entrée.
7. **Technologie** : SVG + GSAP timeline.
8. **Mobile** : identique mais 1,2 s.
9. **Performance** : 1 SVG + 1 PNG de 13 Ko ; ne bloque pas le rendu (le hero est rendu dessous, LCP non retardé : l'image du hero est peinte au premier paint, le voile est un calque séparé).
10. **Repli** : ignorée si `prefers-reduced-motion`, si déjà vue dans la session, ou au premier clic/touche/défilement.

### K2 — Satin vivant (hero)
1. **Intention** : faire sentir la matière du décor produit.
2. **Histoire** : le satin respire doucement ; un reflet chaud suit la main (le curseur), comme une lampe qu'on approche.
3. **État initial** : la photo statique (toujours rendue en `<picture>`, élément LCP).
4. **Étapes** : le canvas WebGL charge la même photo + un masque (sachets = 0), puis apparaît en fondu ; déplacement de 0 à 4 px par un bruit lent **uniquement sur le satin** ; reflet spéculaire calculé à partir des dégradés de luminance du tissu.
5. **Déclencheur** : continu tant que le hero est visible ; curseur / inclinaison.
6. **Résultat** : décor vivant, produit strictement immobile et intact.
7. **Technologie** : WebGL 1, un fragment shader (≈ 60 lignes), pas de Three.js.
8. **Mobile** : DPR plafonné à 1, pas de suivi du curseur (reflet en dérive lente).
9. **Performance** : pause hors écran (IntersectionObserver) et onglet caché ; ressources libérées au démontage.
10. **Repli** : pas de WebGL ou mouvement réduit → photo fixe.

### K3 — Sachet en lévitation
1. **Intention** : le produit est le héros.
2. **Histoire** : le sachet incliné de la photo semble flotter au-dessus du satin.
3–6. Calque séparé (sachet détouré) aligné au pixel sur la photo ; entrée `y −20 → 0` + rotation 0 → 0° (il arrive déjà incliné, comme dans la photo) ; ensuite flottement ±6 px (sinusoïde 6 s) et parallax curseur ±10 px ; le satin bouge à ±4 px, d'où un effet de profondeur.
7. GSAP `quickTo`. 8. Mobile : flottement seul. 9. Transforms uniquement. 10. Statique.

### K6 — Le Coffret (pile de cartes)
Mécanique R11/R12 de la référence. Recto : la carte produit (sachet détouré + 4 actifs) puis 3 photos réelles plein cadre ; verso : fiche de l'actif (usage traditionnel, rôle dans la formule, mention « à valider »). Clavier : ← → pour faire tourner, Entrée/Espace sur « + » pour retourner, Échap pour revenir. Tactile : glisser horizontalement. Repli : changement instantané.

### K7 — Trame carbone
Texte géant « KINGS / MAN » rempli par la trame diagonale du coffret (`background-clip: text`), qui glisse en diagonale avec le scroll (en plus de la parallax R10). Repli : trame fixe.

### K9 — La Déchirure
1. **Intention** : passer du monde Sachet au monde Coffret.
2. **Histoire** : on ouvre le sachet : une fente dentelée apparaît et s'élargit jusqu'à révéler le coffret.
3. **État initial** : section claire ; une fine fente zigzag (8 % de la hauteur) au centre de l'image.
4. **Étapes** : la fente s'ouvre (bords supérieur et inférieur en zigzag) pendant que l'image dézoome de 1,3 à 1 (R17) ; à 100 %, les dents quittent le cadre.
5. **Déclencheur** : scroll lié (`scrub`), sans épinglage (le visiteur n'est jamais bloqué).
6. **Résultat** : image plein cadre + texte + CTA.
7. **Technologie** : `clip-path: polygon()` recalculé par GSAP (≈ 120 points).
8. **Mobile** : dents plus larges (moins de points).
9. **Performance** : une seule couche repeinte ; aucun calcul hors de la section.
10. **Repli** : image visible, bord zigzag statique.

### K12 — Le Rituel (frise)
Ligne orange tracée de « 0 » à « 48 h » ; jalons « Sucer le bonbon », « 30 min – 1 h », « jusqu'à 48 h » qui apparaissent quand la ligne les atteint ; légende qui monte (R18). Mention « indications du fabricant ». Repli : frise complète.

### K16 — Braises
1. **Intention** : finir sur une chaleur, pas sur un formulaire.
2. **Histoire** : des braises naissent de la silhouette de l'écu et montent lentement derrière le dernier appel.
3–6. Points d'émission échantillonnés dans l'alpha de l'écu ; 160–220 particules ; montée + scintillement ; légère attraction vers le curseur.
7. Canvas 2D. 8. Mobile : 90 particules, sans curseur. 9. Boucle arrêtée hors écran. 10. Absente si mouvement réduit.

## 6. Ressources créées (voir `docs/assets.md`)
Détourages (`scripts/cutouts.py`) : sachet incliné, sachet posé, coffret de face, logo et écu provisoires, masque satin du hero. Variantes AVIF/WebP responsives (`scripts/build-images.mjs`).

## 7. Réserves sur le contenu client

- Le document client affirme que le bonbon « **peut inhiber le VIH et protéger de la transmission** ». Cette phrase **n'est pas reprise** : elle est dangereuse (elle peut décourager l'usage du préservatif) et sans fondement établi.
- Les allégations de **traitement** (éjaculation précoce, impuissance, infertilité, « sans effet secondaire », « pas besoin de médicaments ») sont des allégations de santé ou thérapeutiques interdites pour un complément alimentaire dans de nombreux pays. Le site provisoire parle d'« usages traditionnels » et de « sensation », et marque ces passages « à valider ».
- Incohérences à arbitrer : posologie « 1 bonbon en 48 h » (docx) vs « 1 sachet tous les 3 jours » (flyer) ; ingrédients (miel, grenade, sucre dans le docx ; Tongkat Ali, Cynomorium, Maca dans le flyer).
- Les numéros du flyer sont à 8 chiffres ; depuis le 30/11/2024, la numérotation béninoise est à 10 chiffres (préfixe `01`). Les liens utilisent `+229 01 61 67 82 95` : **à confirmer**.
