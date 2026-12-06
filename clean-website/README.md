# Sparkles — Next.js replica

A faithful replication of the [Sparkles Webflow template](https://sparkles-template.webflow.io/)
(a NYC cleaning-service site) rebuilt with **Next.js (App Router) + TypeScript + Tailwind CSS**,
with Framer Motion / CSS animations and a working booking flow.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (type-check + lint + static export of 28 routes) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run test:e2e` | Playwright end-to-end tests (desktop + mobile) |

## Structure

```
src/
  app/            # routes (home, about, services, services/[slug], pricing,
                  #   blog, blog/[slug], faq, book-cleaning, legal, 404, template/*)
  app/api/book/   # booking endpoint → persists to .data/bookings.json
  components/     # Header, Footer, Hero, PricingSection, BookingForm, Accordion, …
  data/           # site.ts (services, pricing, FAQ, team) + blog.ts
  lib/fonts.ts    # Decalotype + Raveo (local) + Bricolage Grotesque + Geist Mono (Google)
public/assets/    # fonts, images, logos, hero video (from the reference CDN)
docs/audit/       # the pre-build audit (site map, design system, assets, animations, …)
docs/FINAL-REPORT.md
```

## Design system
Cream `#FDF8F1` · Ink `#0D1526` · Periwinkle `#B6CBF9` · Lilac `#DCC9F9` · Sunny `#FFCD32` ·
Beige `#F2ECE5`. Display font **Decalotype**, body **Bricolage Grotesque**. See
`/template/style-guide` and `docs/audit/design-system.md`.

## Notes
This is a technical replication for educational purposes. Original design and imagery credit
belongs to BYQ® Studio. See `docs/audit/limitations.md`.
