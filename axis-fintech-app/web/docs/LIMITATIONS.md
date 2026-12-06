# LIMITATIONS

_To be filled during Phase 1._

| # | Limitation | Portée | Mesure |
|---|---|---|---|
| L-01 | Badges de la cordelette du hero (7) masqués dans les comparaisons pixel (`openPage({maskRandom})`) : décalage x aléatoire tiré à un rang différent de la séquence `Math.random` semée. | accueil, toutes largeurs | docs/DECISIONS.md « Lanyard badges masked in pixel compares » |
| L-02 | `Block Notify` (accueil) : état latent possiblement opposé après la fenêtre d'oscillation de 23 px (scrollY ≈ 5443–5466). Sans effet pixel : à ce moment le bloc est hors écran (top ≈ -911 px à scrollY 6300) et les deux côtés se rejoignent dès 7200. | accueil, 1440 | compare/index/1440/state-diff.json (« Block Notify » et ses enfants Label / Label Wrap / Segmented, y=6300, Δ15,5 px) |
| L-03 | Conteneur `framer-1ajg3za-container` (« Viyako badge (demo only, safe to delete) ») : présent 1×1 px, vide et `aria-hidden` dans le clone, absent du DOM vivant de l'original (le runtime le retire hors des domaines du vendeur). Ne peint rien. | toutes les pages | state-diff « extra in clone » à chaque point |
| L-04 | Le balisage est régénéré en React depuis l'arbre extrait (voir DECISIONS) : le clone rend ~2,3× plus de nœuds que l'original (5 142 vs 2 225 `data-framer-name` sur l'accueil), les copies en trop étant des variantes de point de rupture repliées à 0×0. | toutes les pages | `grep -o '[^.]framer-QIEkd' out/index.html` = 171 vs 58 |
