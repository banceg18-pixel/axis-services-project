# Responsive behaviour

Audit dimensions (per brief): **Desktop 1440×900**, **Tablet 768×1024**,
**Mobile 375×812 / 393×851 (Pixel 5)**. FoxBike was verified at all three; the
Playwright suite runs on **desktop-chromium (1440×900)** and **mobile-chromium
(Pixel 5)**.

## Layout changes by breakpoint

| Area | Mobile (<768) | Tablet (768–1023) | Desktop (≥1024) |
|------|---------------|-------------------|-----------------|
| Header | hamburger → full-screen overlay menu | inline nav + Contact Us | inline nav + Contact Us |
| Hero | stacked: copy → card → wordmark | copy + card side by side | 2-col copy/card |
| About stats | image then stats stacked | 2-col image/stats | 2-col |
| Benefit | 1 col | 3 col | 3 col |
| Product grid | 1 col | 2 col | 3 col |
| Section headings | title over subtitle | split title/subtitle | split |
| Footer | stacked columns | multi-col | 4-col |

## Verified

- **No horizontal overflow** at 375 (scrollWidth = clientWidth = 375), 768
  (753 = 753), or desktop. A real overflow bug was found and fixed during QA: the
  Upgrade coverflow's absolutely-positioned side slides overflowed the page and
  pushed the fixed header off-screen on mobile — resolved by clipping the slider
  track (`overflow-hidden`).
- **Touch:** interactions do not depend on hover; all controls are tap-targets.
  Hover-only effects (image zoom, button arrow) are enhancements, not gates.
- **Mobile menu:** opens, locks body scroll, closes on link tap / Escape / route
  change (tested).
- **`prefers-reduced-motion`:** reveals, blur-ins, counters and transitions are
  reduced/disabled; content still renders (final values shown immediately).

## Known responsive notes
- The hero/footer oversized wordmark scales with `clamp(..., 15vw, ...)` and is
  clipped by its container's `overflow-hidden` to prevent overflow at any width.
- Large videos (hero 6.6 MB, ride 15 MB) autoplay muted; on very constrained
  connections this is heavy — see `limitations.md` for the optimisation note.
