# FoxBike — faithful replication of the CycleZone template

A functional, navigable, tested **Next.js** site that reproduces the structure,
design, animations, interactions, and end-to-end user journeys of the
**CycleZone** Framer template
(`https://cyclezone.framer.website/?via=framplates`), rebranded to **FoxBike**.

> It is a real website — not a screenshot or a single landing page. 10 routes,
> 6 product pages, a working contact form, sliders, an accordion, animated
> counters, a mobile menu, and a Playwright test suite.

## Tech stack
- **Next.js 15** (App Router) · **React 19** · **TypeScript** (strict)
- **Tailwind CSS 3** · **Framer Motion 11** (motion) + CSS transitions
- **Playwright** (desktop + mobile e2e)
- Fonts self-hosted via `next/font/google` (Mona Sans, Inter)

## Prerequisites
- **Node.js ≥ 18.18** (developed on Node 24) and npm.

## Install
```bash
npm install
```

## Develop
```bash
npm run dev
# http://localhost:3000  (use -- -p 3100 to pick a port)
```

## Environment variables
None are required to run. Optional:

| Variable | Purpose |
|----------|---------|
| `CONTACT_WEBHOOK_URL` | If set, valid contact submissions are POSTed (as JSON) to this URL. Without it, submissions are validated and appended to `.data/contact-submissions.jsonl`. The form never claims email delivery — wire a provider in `app/api/contact/route.ts` to actually send mail. |

## Test
```bash
npm run test          # Playwright, desktop + mobile projects
npx playwright test --project=desktop-chromium   # one project
npx playwright show-report                        # open the HTML report
```
First time only: `npx playwright install chromium`.

The config uses a **production server** (`next start -p 3100`) and **1 worker**
(reliable on low-memory machines) — run `npm run build` first, or let the
`webServer` start one. Latest result: **58 passed, 6 skipped, 0 failed**.

## Type-check & build
```bash
npm run typecheck     # tsc --noEmit (strict)
npm run build         # production build (13 routes)
npm run start         # serve the production build
```

## Capturing reference screenshots
Reference-vs-FoxBike visual comparison is described in
`docs/reference-audit/` (section-level reference captures were taken during the
audit at 1440×900 / 768×1024 / 375×812). An automated per-pixel diff pipeline is
noted as out of scope in `docs/reference-audit/limitations.md`.

## Project structure
```
app/                      # routes (home, product, product/[slug], contact, 404, api/contact)
components/
  navigation/             # Header (+ mobile menu), Footer
  sections/               # Hero, About, Benefit, Ride, Products, Upgrade, Testimonial, Faq, Cta, PageHero
  products/               # ProductCard, ProductGrid, ProductGallery
  contact/                # ContactForm (client validation)
  animations/             # Reveal, BlurReveal, Counter
  ui/                     # Logo, Button, SectionHeading, ArrowButton, Stars
data/                     # products.ts (6 cycles), site.ts (all copy)
lib/                      # utils
public/assets/            # images, videos, icons (retrieved from the reference)
tests/e2e/                # Playwright workflow specs
docs/reference-audit/     # audit + workflow documentation
docs/quality-report.md    # measured results
```

## Documentation
- `docs/reference-audit/routes.md` — route inventory
- `docs/reference-audit/design-system.md` — colours, type, tokens
- `docs/reference-audit/assets-manifest.md` — every asset + origin
- `docs/reference-audit/animations.md` — animation inventory
- `docs/reference-audit/interactions.md` — interaction inventory
- `docs/reference-audit/user-workflows.md` — end-to-end workflows (+ flows)
- `docs/reference-audit/responsive.md` — breakpoint behaviour
- `docs/reference-audit/limitations.md` — deviations & open items
- `docs/quality-report.md` — numbers, test results, verdict

## What is and isn't included (honest summary)
- ✅ All 10 reference routes, faithful design/layout, animations, interactions,
  working contact form (real validation + persistence), mobile menu, sliders,
  accordion, counters — all rebranded to FoxBike and covered by tests.
- ❌ The reference is a **showcase template**: no cart, checkout, payment, search,
  filter, or sort exist on it, so none is fabricated here. "Buy"-style buttons
  route to `/contact`, matching the reference.
- ⚠️ Contact email delivery and media licensing require configuration before a
  public launch (see `limitations.md`).

Rebranding note: FoxBike reuses CycleZone's visual system and the template's
stock media for fidelity; it is a replication exercise, not an official brand or
an authorized reseller of any third-party bike manufacturer.
