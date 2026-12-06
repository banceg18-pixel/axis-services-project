# Fuse — Next.js replica

A high-fidelity, from-scratch rebuild of the **Fuse Fintech** marketing site
(reference: `https://fuse-fintech.framer.website/`, a Framer template) using
**Next.js + TypeScript + Tailwind CSS v4 + shadcn/ui**.

All visuals (logo, dashboard mock-ups, charts, integration badges, imagery) are
**original artwork** — no proprietary template assets or third-party logo artwork
are reproduced. See [`docs/audit/limitations.md`](docs/audit/limitations.md).

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** (CSS-first tokens in `src/app/globals.css`)
- **shadcn/ui** ("base-nova" style, built on Base UI) — restyled to Fuse tokens
- **motion** (Framer Motion) for scroll-reveal + layout animation
- **react-hook-form + zod** for the contact form
- **Playwright** for navigation, interaction, responsive and visual tests
- Fonts: **Google Sans Flex** (Google Fonts) + **Inter** (`next/font`)

## Getting started

```bash
npm install            # already installed in this repo
npm run dev            # dev server (http://localhost:3000)
npm run build          # production build (26 routes)
npm run start          # serve the production build
```

> Peer-dep note: React 19 means some installs need `--legacy-peer-deps`
> (already applied for `react-hook-form` / `motion`).

## Tests

```bash
npm test               # navigation + interactions + responsive (desktop & mobile)
npm run test:visual    # capture full-page screenshots → docs/comparison/
npm run test:report    # open the last Playwright HTML report
```

The Playwright config builds and serves a production build automatically.

## Project structure

```
src/
  app/                         # App Router routes (see docs/audit/routes.md)
    page.tsx                   # home
    product/[slug]/            # 4 product pages
    pricing/ security/ integrations/
    about/ career/ contact/ changelog/
    customer-stories/ + [slug]/
    privacy-policy/ terms-of-service/ cookie-policy/
    not-found.tsx              # 404
    layout.tsx  globals.css    # shell + design tokens
  components/
    layout/                    # header (mega-menu + mobile sheet), footer
    sections/                  # reusable + page sections (CTA, stories, filters, forms)
    fintech/                   # original dashboard / chart / visual mock components
    ui/                        # shadcn/ui primitives (restyled)
    logo.tsx cta.tsx reveal.tsx section.tsx
  lib/data/                    # structured content (nav, products, pricing, stories, …)
tests/                         # Playwright specs
docs/audit/                    # audit documentation (9 files)
docs/comparison/               # generated replica screenshots (desktop + mobile)
docs/FINAL-REPORT.md           # final report
```

## Notes

- The contact form and hero email capture validate and confirm **locally** — no
  backend is connected. Wire their `onSubmit` handlers to a real API/CRM to deliver.
- `Sign in` / `Book a demo` / `Apply` / `Get started` route to `/contact`
  (the reference has no auth/signup backend either).
