# User workflows — end-to-end

Each workflow below was walked on the reference as a real visitor would, then
reproduced in FoxBike. The reference is a **showcase/marketing template**: it has
rich browsing and a contact form, but **no cart, checkout, search, filter, or
sort**. Only workflows that actually exist are documented and built — none is
invented (per the brief).

Legend for the 18-point template: Name · Objective · User · Entry · Preconditions
· Steps · Interactions · Data · Intermediate states · Validation/rules · Messages
· Destinations · Expected result · Errors · Cancel/resume · Responsive ·
Animations · Tests.

---

## W1 — Discovery navigation
- **Objective:** arrive, understand the brand, reach a category/product.
- **User:** first-time visitor. **Entry:** `/`. **Preconditions:** none.
- **Steps:** land on hero → scroll through sections → open nav (or click "View
  Product") → `/product` → open a card → `/product/<slug>`.
- **Interactions:** nav links, anchor links (About/Benefit/Ride), card clicks.
- **Data/state:** none persisted (reference keeps no state across these; matched).
- **Destinations:** `/`, `/#about|#benefit|#ride`, `/product`, `/product/<slug>`.
- **Expected result:** user reaches a product detail page.
- **Errors:** unknown URL → 404 page. **Cancel/resume:** browser back restores
  the previous route.
- **Responsive:** desktop inline nav; mobile hamburger overlay.
- **Animations:** A1–A6 (hero load, section reveals).
- **Tests:** `navigation.spec.ts`, `routes.spec.ts`.

```
/  ──(View Product | nav "Product")──▶ /product ──(card click)──▶ /product/<slug>
▲                                                                       │
└────────────────────────── Back ◀──────────────────────────────────────┘
```

## W2 — Product browsing → detail
- **Objective:** inspect a specific cycle.
- **Entry:** `/product` or home featured strip.
- **Steps:** view the 6-card grid → click a card → detail page renders with the
  correct product's gallery, rating, short description, type, price, content,
  and 6 features.
- **Interactions:** card link, direct URL, reload.
- **Validation/rules:** slug must map to a known product; unknown slug → 404.
- **Expected result:** correct product data shown; `Back` returns to `/product`.
- **Errors:** `/product/does-not-exist` → 404. **Resume:** reload keeps the page.
- **Animations:** card hover zoom (A8), reveals (A6).
- **Tests:** `product-workflow.spec.ts` (home card, StormPeak data + Back, reload).

## W3 — Product detail interaction
- **Objective:** explore a product and act on it.
- **Steps:** switch gallery image via thumbnail → read content/features → click
  **Book your cycle** (→ `/contact`) or **Back** (→ `/product`).
- **Interactions:** thumbnail select (active state, crossfade), CTA buttons.
- **Expected result:** gallery updates in place; CTAs route correctly.
- **Animations:** gallery crossfade (A14).
- **Tests:** `product-workflow.spec.ts` (gallery switch, Book your cycle route).

## W4 — Contact / enquiry
- **Objective:** send an enquiry about a cycle.
- **Entry:** `/contact` (also via Buy Now / Shop Now / Book your cycle / Contact Us).
- **Preconditions:** none.
- **Steps:** fill Name, Email, (optional) bicycle, Message → Submit.
- **Interactions:** text inputs, select, textarea, submit button.
- **Data:** `{ name, email, bike?, message }`.
- **Intermediate states:** idle → submitting (spinner, button disabled) → success/error.
- **Validation/rules:** Name required; Email required + valid format; Message
  required; bike optional. Validated **client-side and server-side** (`/api/contact`).
  Double-submit guarded while submitting.
- **Messages:** per-field errors ("Please enter your name.", "…valid email…",
  "Please enter a message."); success ("Thanks! Your message has been received…");
  network/server error messages.
- **Destinations:** stays on `/contact` (no navigation).
- **Expected result:** valid → 200, acknowledgement shown, form reset. Invalid →
  422 + field errors, no reset.
- **Errors:** invalid input (handled), network failure (caught → error message).
- **Cancel/resume:** correcting a field clears its error live.
- **Responsive:** 2-col fields on ≥sm, stacked on mobile.
- **Animations:** success/error message fade-in; submit spinner.
- **Tests:** `contact-workflow.spec.ts` (empty, invalid email, valid+reset,
  live-clear). Server verified: 200 on valid, 422 on invalid.

```
fill form ─▶ Submit ─▶ client-validate ──invalid──▶ show field errors (stay)
                           │ valid
                           ▼
                    POST /api/contact ──422──▶ show server errors
                           │ 200
                           ▼
                 success message + reset form
```

## W5 — Testimonial slider
- **Objective:** browse customer testimonials.
- **Steps:** click next/prev arrows or a dot → quote + portrait crossfade to the
  next of 4 slides (cyclic).
- **State:** active index (component-local). **Expected result:** portrait/dot update.
- **Errors/edge:** rapid clicks are safe (index wraps). **Animations:** A11.
- **Tests:** `interactions.spec.ts` (portrait advances person-1 → person-2).
- **Note:** the reference ships one testimonial duplicated across slides; preserved.

## W6 — Upgrade coverflow slider
- **Objective:** browse showcase imagery.
- **Steps:** click prev/next → centre slide swaps, side slides tilt (cyclic).
- **Edge:** overflow is clipped so it never breaks mobile layout (bug fixed).
- **Animations:** A10. **Tests:** exercised via home render + no-overflow checks.

## W7 — FAQ accordion
- **Objective:** get a quick answer.
- **Steps:** click a question → its answer expands, any open one collapses
  (single-open); click again → collapses.
- **State:** open index. **Animations:** A12 (height + "+" rotate).
- **Tests:** `interactions.spec.ts` (first open by default, single-open, re-close).

## W8 — General navigation & resilience
- **Covers:** header/footer/card/button navigation, browser back/forward, reload,
  direct URL entry, repeated interactions, mobile menu open→navigate→auto-close,
  Escape to close, scroll-lock while open.
- **Expected result:** no broken links, no lost state where the reference keeps
  none, no layout break on repeat.
- **Tests:** `navigation.spec.ts`, `routes.spec.ts`.

---

## State & persistence summary
The reference does **not** persist cart/filter/form state across navigation
(there is no such state to persist). FoxBike matches this: component state
(slider index, accordion, gallery, menu) is local and intentionally resets on
route change, exactly as the reference does. No sensitive data is stored client-side.
The only persisted data is server-side contact submissions (local JSONL log).
