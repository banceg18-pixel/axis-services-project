# Limitations, deviations & open items

Honest record of everything that differs from the reference, could not be
verified, or needs follow-up.

## Intentional rebranding changes (CycleZone → FoxBike)
- Brand name everywhere visible (logo, headings, testimonial, FAQ, footer,
  metadata, email `hello@foxbike.com`). The big hero/footer wordmark reads
  **FOX BIKE** (was CYCLE ZONE).
- Logo is a text logotype with a line-style bicycle glyph (as the reference), now
  "Fox**Bike**".
- Framer attribution removed ("Made in Framer" badge, "Built in framer",
  "Create by Abdul Rahman"); footer credit is "Built with Next.js".
- The reference's self-hosted Inter is replaced by Google-Fonts Inter; **Lemonada**
  (loaded but unused in visible text on the reference) is omitted.

## Reference quirks — deliberately corrected (logged for transparency)
- **Real-estate placeholder text:** the reference `/product` page's "Ride" band
  reads "Premium properties for smart real buyers … dream homes" — an obvious
  leftover from another template. FoxBike substitutes coherent cycling copy.
- Typos corrected: "Conatct us" → "Contact us"; "Choose your bycyle" → "Choose
  your bicycle"; anchor `#benifit` → `#benefit`.
- A few reference feature descriptions had trailing-character typos
  (e.g. "exploration.s", a double full-stop); cleaned.

## Reference quirks — preserved faithfully
- Prices kept verbatim, including **UrbanVolt X "$10,99"** (an apparent typo for
  $1,099) — preserved as observed, flagged in `data/products.ts`.
- Rating formats are inconsistent on the reference — `(4.45)`, `(800)`, `(1200)`,
  `(4.4/5)`, `(4.7/5)` — reproduced exactly.
- RideVolt's 6th feature ("Modern Aerodynamic Design") has **no** description on
  the reference; preserved as empty.
- The testimonial is a single testimonial duplicated across 4 slider slides
  (same quote/name, different photos); reproduced as-is.
- "Explore Cycles" links to `/` on the reference; matched rather than "fixed".
- The contact `select` on the reference offered only 4 bikes; FoxBike lists all 6
  for coherence (a deliberate, documented expansion).

## Functional scope (reference is a showcase, not a store)
- **No cart, checkout, payment, search, filter, sort, or wishlist exist on the
  reference.** None was fabricated. All "buy"-style CTAs route to `/contact`,
  exactly as the reference does.
- **Contact form:** performs real client + server validation and persists valid
  submissions to `.data/contact-submissions.jsonl`. It does **not** send email.
  To deliver enquiries, set `CONTACT_WEBHOOK_URL` (forwards the JSON payload) or
  wire an email/form provider in `app/api/contact/route.ts`. Local file
  persistence requires a Node server (`next start`); on read-only/serverless
  hosts it no-ops but still acknowledges validated input.

## Assets
- Benefit card 3 reuses `stormpeak-pro.png`; the reference's exact third benefit
  image was not separately isolated during the audit (a real reference image is
  used).
- The reference slider-arrow SVGs are stored for provenance but the UI renders
  themeable inline-SVG arrows instead.
- **Media licensing** for the template's photos/videos should be verified before
  any public launch.

## Performance notes
- Hero video (6.6 MB) and Ride video (15 MB) autoplay muted. They are faithful to
  the reference but heavy; a production launch could add poster-first lazy
  playback or transcoded/smaller sources. Ride video uses `preload="metadata"`.

## Not verified / out of scope
- **Pixel-level diffing** against the reference was not run as an automated
  image-diff pipeline (no stable side-by-side screenshot harness in this
  environment). Visual fidelity was verified by structured computed-style capture
  and direct comparison, not by per-pixel diff images. Section-level screenshots
  of the reference were captured during the audit.
- **Exact animation durations** on the reference were not all measurable; FoxBike
  timings are tuned estimates (see `animations.md`).
- Browser matrix: tests run on Chromium (desktop + mobile emulation). Firefox /
  WebKit were not run in this environment.
- Analytics, SEO sitemap/robots, and cookie-consent were not part of the
  reference template and were not added.
