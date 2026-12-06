# Limitations

## Contenu à corriger au rebranding
- Titres de page « … - OUTLAW Studio » sur fiches produits, `/style/*`, `/legal/term` (reproduits tels quels).
- Texte des conditions mentionnant « SyndiSwitch ».
- « favor » / « flavor » sur `/about`.
- Paragraphe du manifeste (accueil) : « We have extensive experience across a range of commercial sectors… » — texte d'agence, sans rapport avec une boulangerie.

## Valeurs estimées
(à compléter)
- Icon Mobile (croix/burger) : spring `bounce .2, 0.4 s` approchée par `cubic-bezier(.3,1.3,.5,1)` en CSS — sans effet visible car l'icône du header ne change jamais de variante et la croix de l'overlay est montée déjà fermée (comme l'original).
- `tel:` du footer écrit sans espaces (`tel:+1234567890`) alors que l'original a `tel:+1 234 567 890` (espaces invalides dans un URI tel).
- Accueil : le header de l'original est caché en haut de page à l'arrivée sur `/` (opacity 0, y −64) ; le clone l'affiche jusqu'au premier défilement vers le bas. Non comparé (header masqué dans les captures).
- Accueil, Key Featured (titre) : l'image passe de `scale 0, largeur 0` à `scale 1, 12 %` ; l'original passe d'une position absolue à une position en ligne (animation de layout). Résultat final identique, trajectoire approchée.
- **Licence Champagne & Limousines** : gratuite pour usage personnel seulement ; l'intégration web (@font-face) exige la licence commerciale (don à l'autrice, cf. brand/licenses/). À régler avant la mise en ligne.
- **Bonhomme Richard** non fourni : remplacé par Pinyon Script (style proche, métriques différentes — les titres « fit-text » sont mesurés pour Pinyon et devront être re-mesurés avec `scripts/measure-fit.mjs` si la vraie police arrive).
- **Images** : tant que la facturation Gemini n'est pas activée, les photos sont des compositions d'illustrations de la charte (provisoires). Les deux photos fournies (croissant, pain au chocolat) sont détourées automatiquement (seuil saturation/assombrissement) — à revoir si de nouvelles photos ont un fond moins uniforme.
- La comparaison pixel avec le template d'origine (compare/) n'a plus de sens après la refonte : elle reste valable pour la structure (hauteurs) mais plus pour les couleurs/typos.
