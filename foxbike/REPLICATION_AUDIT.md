# RABE Bike replication audit

Source: https://www.rabe-bike.de/en (Vue Storefront / Shopware-based e-commerce site, Tailwind CSS v4, Nunito Sans font).

## Scope decision

The source is a **live e-commerce shop** with a real-time product catalog (thousands of
SKUs), an Elasticsearch-backed search/catalog API, live pricing, cart, customer accounts,
leasing/financing integrations and checkout — all backed by infrastructure this project
has no access to, and populated with third-party branded content (Trek, CUBE, Cannondale,
Orbea, Focus, KTM, Kalkhoff...) that the owner intends to replace.

Per the owner's direction, this project reproduces the **design system and UX**
faithfully — layout, components, animations, interactions, responsive behavior — backed by
a small curated set of real sample data (real model names/colors/prices/photos captured
from the source), rather than mirroring the full live catalog or backend. Cart, wishlist
and checkout are implemented as real client-side interactions (localStorage-backed),
without a payment backend.

## Pages / routes implemented

- `/` — homepage
- `/[category]` — category listing (e-bike, mountain-bike, road-gravel-bike, trekking,
  kids, accessories, sale) with client-side brand/availability filters
- `/[category]/[slug]` — product detail page (18 sample products)
- `/contact`, `/stores`, `/faq`, `/shipping`, `/withdrawal`, `/leasing`, `/warranty`,
  `/account`, `/account/delete`, `/wishlist`, `/checkout`, `/brands`, `/bikefinder`,
  `/assembly-videos`, `/info-swiss`, `/info-french`, `/about`, `/cancellation`,
  `/payment-options`, `/best-price-guarantee`, `/privacy`, `/imprint`,
  `/cookie-settings`, `/battery-disposal`

All links in the header, mega menu, mobile menu and footer resolve to a real route (no
dead links, no 404s outside the intentional not-found page).

## Components

- **Header**: sticky; transparent + white text over the hero gradient on hero pages
  (home + category pages), switches to solid white on scroll (>90px) or immediately on
  non-hero pages; mega menu on hover (subcategory list + tagline + Bikefinder CTA);
  mobile hamburger drawer with expandable subcategory accordions
- **Hero**: skewed diagonal mesh-gradient banner (CSS clip-path + gradient, replicating
  the source's diagonal-cut hero), 3-slide carousel with arrows + dots
- **BestSellers**: auto-rotating (6s) crossfade product showcase, matches source content
  (Cannondale Topstone 1, CUBE Stereo Hybrid, Trek Madone SL 5)
- **ProductCarousel**: horizontal snap-scroll row, used for "Road bikes and gravel bikes"
  and "Our best offers"
- **StoresBanner**: "35 years in Bavaria" CTA section with simplified store-pin layout
  (see Known limitations — the real Bavaria vector map isn't reproduced)
- **EditorialCards**, **BrandsSection**, **SeoText**: real scraped copy from the homepage
- **CategoryHero / CategoryListing**: diagonal category banner (color varies per
  category), subcategory tile grid, brand/availability filter sidebar, product grid
- **ProductDetail**: gallery with thumbnails, color variant swatches, size selector with
  stock state, add-to-cart, wishlist toggle, leasing/financing note, description
- **CartDrawer / SearchPanel / MobileMenu**: slide-in / fade panels (Framer Motion),
  cart and wishlist persisted to localStorage
- **Footer**: full column layout (service/help/legal links), payment method grid, 5 real
  store addresses, real disclaimer text scraped from the source

## Fonts, colors, assets

- Font: Nunito Sans Variable (`next/font/google`), matching the source's computed
  `font-family`
- Color tokens sampled from screenshots into a Tailwind v4 `@theme` (teal/cyan hero
  gradient, lime accent, navy footer, red sale/discount, green add-to-cart) — not
  pixel-measured hex values from source CSS, since the source's compiled Tailwind
  utilities don't expose named color tokens directly
- Real downloaded assets: RABE logo (`logo.svg`, white wordmark), favicon, 8 brand
  logos (Cannondale, CUBE, Focus, Garmin, KTM, Kalkhoff, Orbea, Trek), category icons,
  and ~14 real product photos, all in `public/images/`

## Known limitations / alternative implementations

- **Product catalog**: 18 representative products (real names/colors/prices/photos),
  not the live ~thousands-SKU catalog. Sample images are reused across a few products
  where a distinct photo wasn't captured for that exact model — intentional, since the
  owner will replace this dataset.
- **Bavaria store map**: the source renders an interactive SVG map of Bavaria with a pin
  per store; this project uses a simplified pin-tile layout instead, since the source
  map's vector path data isn't something that can be faithfully extracted from a live
  render (documented in `StoresBanner.tsx`).
- **Subcategory icons**: the source uses a distinct illustration per MTB/road/etc.
  subtype; this project reuses one generic bike glyph (`BikeIcon.tsx`) for all subtypes.
- **Search / mega-menu subcategory filters**: search and the mega menu's subcategory
  links work against the sample dataset (no subcategory field on products yet), so a
  subcategory link currently lands on the parent category page rather than pre-filtering.
- **Cart / checkout / account**: fully interactive client-side (add/remove/qty, wishlist,
  localStorage persistence, working "place order" confirmation), but there is no real
  payment, auth or leasing backend — this mirrors what's achievable without the source's
  proprietary infrastructure.
- **Static content pages** (Imprint, Privacy, Leasing, etc.): short, factual copy built
  only from information actually captured from the source (phone number, store addresses,
  payment partners, footer disclaimers) — not fabricated legal text. Marked for the owner
  to complete with real legal detail before production use.

## Verification done

- `npm run build` — 53 routes, zero TypeScript errors
- `npm run lint` — zero errors/warnings
- Manual route smoke-test via curl for `/`, category pages, product pages, and static
  pages (200 everywhere; unknown category returns 404)
- Visual side-by-side comparison against the live site in a browser was retried and is
  now closed out: the source site (rabe-bike.de) served an anti-bot/challenge page to
  the automated browser tab (screenshots and page-text reads failed with "Frame with ID 0
  is showing error page"), so an automated pixel comparison isn't possible without
  bypassing bot protection, which this project does not do. Per the owner's decision,
  this audit and the earlier manual/curl-based verification stand as the final
  verification; no further automated visual diff was attempted.
