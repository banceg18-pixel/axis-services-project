# Design system — captured from the CycleZone reference

All values below were measured from the reference via computed styles during the
audit, then encoded as tokens in `tailwind.config.ts` and `app/globals.css`.

## Colours

| Token | Value | Usage (reference) |
|-------|-------|-------------------|
| `accent` | `#FFC300` (rgb 255,195,0) | Buy Now / Contact Us / Shop Now buttons, accent dots, highlights |
| `accent-dark` | `#E6AF00` | accent hover |
| `paper` | `#F7F7F7` (rgb 247,247,247) | default page background |
| `ink` | `#0A0A0A` | header bar, footer, dark sections, body text on light |
| `white` | `#FFFFFF` | cards, "Explore Cycles" button |
| testimonial panel | `#E9E7E2` | soft neutral behind the testimonial quote |

The accent `#FFC300` is retained for FoxBike (it reads equally well as a
fox-amber), so the palette is unchanged by the rebrand.

## Typography

| Role | Family | Weight | Notes |
|------|--------|--------|-------|
| Headings / display / prominent text | **Mona Sans** | 500 (700 for the big wordmark) | e.g. H1 46px @1024 vw, letter-spacing ≈ -1.84px; section H2 ≈ 38px |
| Body / small text | **Inter** | 400 | paragraphs, labels, nav |

- The reference loads Mona Sans + Lemonada from Google Fonts and Inter from the
  Framer CDN. FoxBike self-hosts **Mona Sans** and **Inter** via `next/font/google`
  (Lemonada was loaded but not used in any visible heading, so it is omitted).
- Headings use tight tracking (`-0.04em` token `tracking-tightest`).

## Spacing, radius & layout

| Token | Value |
|-------|-------|
| container max-width | `1200px` (`max-w-container`) |
| side gutter | 20px (mobile) → 40px (lg) |
| button radius | `8px` (`rounded-btn`) |
| card radius | `20px` (`rounded-card`) |
| section vertical rhythm | ~80px (`py-20`) → ~112px (`lg:py-28`) |
| header height | 60px, fixed, dark |

## Motion tokens

| Token | Value | Usage |
|-------|-------|-------|
| primary easing | `cubic-bezier(0.44, 0, 0.56, 1)` (`ease-framer`) | reveals, hovers, sliders |
| reveal duration | ~0.7s | section fade-up |
| blur-reveal | ~0.6s, per-word stagger ~0.06s | heading entrances |
| counter | ~1.6s easeOutCubic | stat count-up |

## Breakpoints (Tailwind defaults, matched to reference behaviour)

| Name | Width | Key change |
|------|-------|-----------|
| base | <640 | single column, mobile menu (hamburger) |
| `sm` | ≥640 | 2-col product grid |
| `md` | ≥768 | inline header nav, split section headings, 3-col benefit grid |
| `lg` | ≥1024 | 3-col product grid, wider gutters, hero 2-col |

Reference audit dimensions used: **1440×900** (desktop), **768×1024** (tablet),
**375×812 / 393×851** (mobile).
