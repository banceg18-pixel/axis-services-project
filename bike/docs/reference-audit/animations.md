# Animation inventory

Observed on the reference during the audit and reproduced in FoxBike with
Framer Motion + CSS. Durations marked *(est.)* are visual estimates, not exact
measurements (the reference's timings could not all be read programmatically).
All animations respect `prefers-reduced-motion` (reduced/disabled).

| ID | Page | Component | Trigger | From → To | Properties | Duration | Easing | Mobile | Test |
|----|------|-----------|---------|-----------|------------|----------|--------|--------|------|
| A1 | Home | Hero title | load | blur+offset → sharp | opacity, y, blur | 0.8s *(est.)* | framer | same | ✅ visible |
| A2 | Home | Hero subtitle/buttons | load (staggered) | fade-up | opacity, y | 0.7s | framer | same | ✅ |
| A3 | Home | Hero product card | load | slide-in from right | opacity, x | 0.8s | framer | reduced travel | ✅ |
| A4 | Home | Hero wordmark | load | fade-up | opacity, y | 1.0s | framer | same | ✅ |
| A5 | all | Section headings (`BlurReveal`) | scroll in-view | per-word blur → sharp | blur, opacity, y | 0.6s, stagger 0.06s | framer | same | ✅ counters/sections visible |
| A6 | all | Section bodies/cards (`Reveal`) | scroll in-view | fade-up | opacity, y (28px) | 0.7s | framer | same | ✅ |
| A7 | Home | Stat counters | scroll in-view | 0 → target (200+, 98%, 150+, 80+) | number | 1.6s | easeOutCubic | same | ✅ asserts final values |
| A8 | Home/listing | Product & benefit card image | hover | scale 1 → 1.05 | transform | 0.5s | framer | n/a (touch) | ✅ cards clickable |
| A9 | all | Buttons | hover | bg colour shift; arrow slide (`→`) | background, translateX | 0.3s | framer | n/a | ✅ |
| A10 | Home | Upgrade coverflow | arrow click | slide reposition + rotateY tilt | x, scale, rotateY, opacity | 0.6s | framer | same | ✅ (indirectly via layout) |
| A11 | Home | Testimonial slider | arrow/dot click | quote + portrait crossfade | opacity, y, scale | 0.4s | framer | same | ✅ portrait changes |
| A12 | Home | FAQ accordion | click | height 0 ↔ auto; "+" rotates 45° | height, opacity, rotate | 0.35s | framer | same | ✅ open/close |
| A13 | all | Header mobile menu | hamburger click | overlay fade/slide; icon morph to × | opacity, y | 0.25s | framer | same | ✅ open/close/esc |
| A14 | detail | Product gallery | thumbnail click | active image crossfade | opacity, scale | 0.35s | framer | same | ✅ active switch |

## Load vs scroll vs scroll-linked
- **Load:** hero sequence (A1–A4) uses `animate` on mount.
- **Scroll-into-view (triggered once on entry):** A5, A6, A7 use `whileInView` /
  IntersectionObserver. This matches the reference, whose section reveals fire on
  entry rather than being continuously scroll-linked.
- **Scroll-linked (progress-driven):** the reference uses mostly entry reveals, not
  parallax scrubbing; FoxBike mirrors that (no heavy scroll-scrubbing introduced).

## Fidelity notes
- The reference's signature **per-word blur-in heading** (e.g. "Inspired by
  Riders" un-blurring) is reproduced as `BlurReveal` (A5).
- Exact reference durations were not all measurable; values are tuned to look
  equivalent and are flagged as estimates per the brief.
