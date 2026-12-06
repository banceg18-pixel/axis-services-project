# Inventaire des liens

Généré par `scripts/audit/links-md.mjs` depuis `reference/interactions/shared/links.json` (`scripts/audit/links-inventory.mjs` : liens `<a>` visibles dans `reference/dom/<page>/{1440,390}.html`, JS désactivé, viewport = largeur). Destination = chemin résolu depuis l'URL de la page (le DOM utilise des chemins relatifs `./`, `../`). Statuts : **réel** (cible fonctionnelle et cohérente), **placeholder** (cible factice), **incohérent** (cible absente ou hors sujet).

Hors `<a>` : « Cart ( 0 ) » est un `<button>` (ouvre le tiroir panier) ; le hamburger (390) est un `<button>` qui ouvre le Menu Overlay ; aucun lien n'a `rel` (les `_blank` n'ont pas `rel="noopener"`).

## Header et footer (identiques sur toutes les pages ; la 404 a le header mais pas de footer)

| page | breakpoint | label | destination | target | statut |
|---|---|---|---|---|---|
| toutes | 1440 | logo (img) | `/` | — | réel |
| toutes | 1440 | ABOUT , | `/about` | — | réel |
| toutes | 1440 | CONTACT , | `/contact` | — | réel |
| toutes | 1440 | SHOP , | `/framer-commerce` | — | réel |
| toutes | 1440 | HELLO@SWEETMORELS.COM | `mailto:Hello@sweetmorels.com ` | _blank | placeholder — adresse fictive ; espace final dans le href |
| toutes | 1440 | HOME | `/` | — | réel |
| toutes | 1440 | ABOUT US | `/about` | — | réel |
| toutes | 1440 | SHOP | `/framer-commerce` | — | réel |
| toutes | 1440 | CONTACT | `/contact` | — | réel |
| toutes | 1440 | INSTAGRAM | `https://instagram.com/chanbaovu` | _blank | placeholder — compte personnel de l'auteur |
| toutes | 1440 | X/TWITTER | `https://x.com/chanbaooo` | _blank | placeholder — compte personnel de l'auteur |
| toutes | 1440 | Ocala, FL 34471, USA | `https://www.google.com/maps` | — | placeholder — Google Maps sans lieu |
| toutes | 1440 | +1 234 567 890 | `tel:+1 234 567 890` | — | placeholder — numéro fictif (espaces dans `tel:`) |
| toutes | 1440 | DESIGN & CREATED BY MINO | `https://www.framer.com/@bao-chan-lsn0jd/` | _blank | réel — crédit auteur (à retirer/adapter au rebranding) |
| toutes | 1440 | GET TEMPLATE | `/get-template` | — | incohérent — page de vente du template de l'auteur (200, hors sitemap) |
| toutes | 1440 | TERM OF SERVICES | `/legal/term` | — | réel (contenu « SyndiSwitch » incohérent) |
| toutes | 390 | logo (img) | `/` | — | réel |
| toutes | 390 | HELLO@SWEETMORELS.COM | `mailto:Hello@sweetmorels.com ` | _blank | placeholder — adresse fictive ; espace final dans le href |
| toutes | 390 | HOME | `/` | — | réel |
| toutes | 390 | ABOUT US | `/about` | — | réel |
| toutes | 390 | SHOP | `/framer-commerce` | — | réel |
| toutes | 390 | CONTACT | `/contact` | — | réel |
| toutes | 390 | INSTAGRAM | `https://instagram.com/chanbaovu` | _blank | placeholder — compte personnel de l'auteur |
| toutes | 390 | X/TWITTER | `https://x.com/chanbaooo` | _blank | placeholder — compte personnel de l'auteur |
| toutes | 390 | Ocala, FL 34471, USA | `https://www.google.com/maps` | — | placeholder — Google Maps sans lieu |
| toutes | 390 | +1 234 567 890 | `tel:+1 234 567 890` | — | placeholder — numéro fictif (espaces dans `tel:`) |
| toutes | 390 | DESIGN & CREATED BY MINO | `https://www.framer.com/@bao-chan-lsn0jd/` | _blank | réel — crédit auteur (à retirer/adapter au rebranding) |
| toutes | 390 | GET TEMPLATE | `/get-template` | — | incohérent — page de vente du template de l'auteur (200, hors sitemap) |
| toutes | 390 | TERM OF SERVICES | `/legal/term` | — | réel (contenu « SyndiSwitch » incohérent) |
| toutes | 390 (Menu Overlay, après clic hamburger) | SHOP | `/framer-commerce` | — | réel |
| toutes | 390 (Menu Overlay) | ABOUT | `/about` | — | réel |
| toutes | 390 (Menu Overlay) | CONTACT | `/contact` | — | réel |

Note : à 810 la nav header est complète (About, Contact, Shop, Cart) comme en 1440 ; le footer a les mêmes 12 liens à toutes les largeurs. Sur les pages à 2 niveaux (`/legal/term`, `/style/*`, `/framer-commerce/*`) les href sont écrits `../…` mais résolvent vers les mêmes chemins.

Contrôle : header/footer identiques (label, destination résolue, target) sur toutes les pages hors 404 : oui.

## Liens propres à chaque page

| page | breakpoint | label | destination | target | statut |
|---|---|---|---|---|---|
| 404 | 1440 | BACK TO HOME | `/` | — | réel |
| 404 | 390 | BACK TO HOME | `/` | — | réel |
| home | 1440 | EXPLORE SWEETNESS | `/framer-commerce` | — | réel |
| home | 1440 | MORE ABOUT US | `(aucun href)` | — | incohérent — `<a>` sans href (non cliquable) |
| home | 1440 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| home | 1440 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| home | 1440 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| home | 1440 | FOLLOW US | `(aucun href)` | — | incohérent — `<a>` sans href (non cliquable) |
| home | 390 | EXPLORE SWEETNESS | `/framer-commerce` | — | réel |
| home | 390 | MORE ABOUT US | `(aucun href)` | — | incohérent — `<a>` sans href (non cliquable) |
| home | 390 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| home | 390 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| home | 390 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| home | 390 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| home | 390 | FOLLOW US | `(aucun href)` | — | incohérent — `<a>` sans href (non cliquable) |
| about | 1440 | (aucun lien dans le contenu) | — | — | — |
| about | 390 | (aucun lien dans le contenu) | — | — | — |
| contact | 1440 | (aucun lien dans le contenu) | — | — | — |
| contact | 390 | (aucun lien dans le contenu) | — | — | — |
| shop | 1440 | ALL | `/framer-commerce` | — | réel |
| shop | 1440 | SOFT BAKED | `/style/soft-baked` | — | réel |
| shop | 1440 | CREAM FILLED | `/style/cream-filled` | — | réel |
| shop | 1440 | EXTRA GLAZED | `/style/extra-glazed` | — | réel |
| shop | 1440 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| shop | 1440 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| shop | 1440 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| shop | 1440 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| shop | 1440 | EXTRA GLAZED SUGARED DELIGHT $ 18.00 · BITE NOW | `/framer-commerce/sugared-delight` | — | réel |
| shop | 1440 | EXTRA GLAZED SUGAR CLOUD $ 20.00 · BITE NOW | `/framer-commerce/sugar-cloud` | — | réel |
| shop | 390 | ALL | `/framer-commerce` | — | réel |
| shop | 390 | SOFT BAKED | `/style/soft-baked` | — | réel |
| shop | 390 | CREAM FILLED | `/style/cream-filled` | — | réel |
| shop | 390 | EXTRA GLAZED | `/style/extra-glazed` | — | réel |
| shop | 390 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| shop | 390 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| shop | 390 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| shop | 390 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| shop | 390 | EXTRA GLAZED SUGARED DELIGHT $ 18.00 · BITE NOW | `/framer-commerce/sugared-delight` | — | réel |
| shop | 390 | EXTRA GLAZED SUGAR CLOUD $ 20.00 · BITE NOW | `/framer-commerce/sugar-cloud` | — | réel |
| style-soft-baked | 1440 | ALL | `/framer-commerce` | — | réel |
| style-soft-baked | 1440 | SOFT BAKED | `/style/soft-baked` | — | réel |
| style-soft-baked | 1440 | CREAM FILLED | `/style/cream-filled` | — | réel |
| style-soft-baked | 1440 | EXTRA GLAZED | `/style/extra-glazed` | — | réel |
| style-soft-baked | 1440 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| style-soft-baked | 390 | ALL | `/framer-commerce` | — | réel |
| style-soft-baked | 390 | SOFT BAKED | `/style/soft-baked` | — | réel |
| style-soft-baked | 390 | CREAM FILLED | `/style/cream-filled` | — | réel |
| style-soft-baked | 390 | EXTRA GLAZED | `/style/extra-glazed` | — | réel |
| style-soft-baked | 390 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| style-cream-filled | 1440 | ALL | `/framer-commerce` | — | réel |
| style-cream-filled | 1440 | SOFT BAKED | `/style/soft-baked` | — | réel |
| style-cream-filled | 1440 | CREAM FILLED | `/style/cream-filled` | — | réel |
| style-cream-filled | 1440 | EXTRA GLAZED | `/style/extra-glazed` | — | réel |
| style-cream-filled | 1440 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| style-cream-filled | 1440 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| style-cream-filled | 390 | ALL | `/framer-commerce` | — | réel |
| style-cream-filled | 390 | SOFT BAKED | `/style/soft-baked` | — | réel |
| style-cream-filled | 390 | CREAM FILLED | `/style/cream-filled` | — | réel |
| style-cream-filled | 390 | EXTRA GLAZED | `/style/extra-glazed` | — | réel |
| style-cream-filled | 390 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| style-cream-filled | 390 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| style-extra-glazed | 1440 | ALL | `/framer-commerce` | — | réel |
| style-extra-glazed | 1440 | SOFT BAKED | `/style/soft-baked` | — | réel |
| style-extra-glazed | 1440 | CREAM FILLED | `/style/cream-filled` | — | réel |
| style-extra-glazed | 1440 | EXTRA GLAZED | `/style/extra-glazed` | — | réel |
| style-extra-glazed | 1440 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| style-extra-glazed | 1440 | EXTRA GLAZED SUGAR CLOUD $ 20.00 · BITE NOW | `/framer-commerce/sugar-cloud` | — | réel |
| style-extra-glazed | 1440 | EXTRA GLAZED SUGARED DELIGHT $ 18.00 · BITE NOW | `/framer-commerce/sugared-delight` | — | réel |
| style-extra-glazed | 390 | ALL | `/framer-commerce` | — | réel |
| style-extra-glazed | 390 | SOFT BAKED | `/style/soft-baked` | — | réel |
| style-extra-glazed | 390 | CREAM FILLED | `/style/cream-filled` | — | réel |
| style-extra-glazed | 390 | EXTRA GLAZED | `/style/extra-glazed` | — | réel |
| style-extra-glazed | 390 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| style-extra-glazed | 390 | EXTRA GLAZED SUGAR CLOUD $ 20.00 · BITE NOW | `/framer-commerce/sugar-cloud` | — | réel |
| style-extra-glazed | 390 | EXTRA GLAZED SUGARED DELIGHT $ 18.00 · BITE NOW | `/framer-commerce/sugared-delight` | — | réel |
| product-creamy-blossom | 1440 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| product-creamy-blossom | 1440 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| product-creamy-blossom | 1440 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| product-creamy-blossom | 390 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| product-creamy-blossom | 390 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| product-creamy-blossom | 390 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| product-creamy-blossom | 390 | EXTRA GLAZED SUGARED DELIGHT $ 18.00 · BITE NOW | `/framer-commerce/sugared-delight` | — | réel |
| product-cocoa-dreamer | 1440 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| product-cocoa-dreamer | 1440 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| product-cocoa-dreamer | 1440 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| product-cocoa-dreamer | 390 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| product-cocoa-dreamer | 390 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| product-cocoa-dreamer | 390 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| product-cocoa-dreamer | 390 | EXTRA GLAZED SUGARED DELIGHT $ 18.00 · BITE NOW | `/framer-commerce/sugared-delight` | — | réel |
| product-velvet-sprinkle | 1440 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| product-velvet-sprinkle | 1440 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| product-velvet-sprinkle | 1440 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| product-velvet-sprinkle | 390 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| product-velvet-sprinkle | 390 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| product-velvet-sprinkle | 390 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| product-velvet-sprinkle | 390 | EXTRA GLAZED SUGARED DELIGHT $ 18.00 · BITE NOW | `/framer-commerce/sugared-delight` | — | réel |
| product-caramel-drizzle | 1440 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| product-caramel-drizzle | 1440 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| product-caramel-drizzle | 1440 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| product-caramel-drizzle | 390 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| product-caramel-drizzle | 390 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| product-caramel-drizzle | 390 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| product-caramel-drizzle | 390 | EXTRA GLAZED SUGARED DELIGHT $ 18.00 · BITE NOW | `/framer-commerce/sugared-delight` | — | réel |
| product-sugared-delight | 1440 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| product-sugared-delight | 1440 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| product-sugared-delight | 1440 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| product-sugared-delight | 390 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| product-sugared-delight | 390 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| product-sugared-delight | 390 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| product-sugared-delight | 390 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| product-sugar-cloud | 1440 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| product-sugar-cloud | 1440 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| product-sugar-cloud | 1440 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| product-sugar-cloud | 390 | CREAM FILLED CREAMY BLOSSOM $ 17.50 · BITE NOW | `/framer-commerce/creamy-blossom` | — | réel |
| product-sugar-cloud | 390 | EXTRA GLAZED COCOA DREAMER $ 22.00 · BITE NOW | `/framer-commerce/cocoa-dreamer` | — | réel |
| product-sugar-cloud | 390 | SOFT BAKED VELVET SPRINKLE $ 15.90 · BITE NOW | `/framer-commerce/velvet-sprinkle` | — | réel |
| product-sugar-cloud | 390 | CREAM FILLED CARAMEL DRIZZLE $ 20.50 · BITE NOW | `/framer-commerce/caramel-drizzle` | — | réel |
| legal-term | 1440 | (aucun lien dans le contenu) | — | — | — |
| legal-term | 390 | (aucun lien dans le contenu) | — | — | — |

Notes :
- `home` : « MORE ABOUT US » et « FOLLOW US » sont des « Button Main » rendus en `<a>` **sans href** (pas de navigation) — vraisemblablement `/about` et un réseau social attendus.
- `home` / fiches produit : le nombre de cartes produit visibles diffère entre 1440 et 390 (carrousel / grille responsive) ; toutes pointent vers des fiches existantes.
- `404` : en 390 seul le logo et « BACK TO HOME » sont visibles (pas de footer sur la 404).
- `/get-template` répond 200 (« CUSTOM TEMPLATE SERVICES … PAID $59 ») : page de l'auteur du template, absente du sitemap.
