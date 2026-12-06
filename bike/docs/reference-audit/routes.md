# Route inventory — CycleZone → FoxBike

Reference site audited: `https://cyclezone.framer.website/?via=framplates`
(a Framer template, "CycleZone — Modern bicycle Store"). All routes below were
confirmed to exist on the reference by direct navigation and by parsing internal
links, menus, and the footer during the audit.

| # | Reference URL | FoxBike route | Type | Role | Status | Validation |
|---|---------------|---------------|------|------|--------|------------|
| 1 | `/` | `/` | Landing (static) | Home — hero, about, benefits, ride, featured products, upgrade, testimonials, FAQ, CTA | ✅ Implemented | ✅ Tested |
| 2 | `/product` | `/product` | Listing (static) | Full catalogue of 6 cycles | ✅ Implemented | ✅ Tested |
| 3 | `/product/velocity-x-cycle` | same | Detail (SSG/CMS) | Product detail | ✅ Implemented | ✅ Tested |
| 4 | `/product/trailnova-x` | same | Detail (SSG/CMS) | Product detail | ✅ Implemented | ✅ Tested |
| 5 | `/product/urbanride-elite` | same | Detail (SSG/CMS) | Product detail | ✅ Implemented | ✅ Tested |
| 6 | `/product/stormpeak-pro` | same | Detail (SSG/CMS) | Product detail | ✅ Implemented | ✅ Tested |
| 7 | `/product/ridevolt` | same | Detail (SSG/CMS) | Product detail | ✅ Implemented | ✅ Tested |
| 8 | `/product/urbanvolt-x` | same | Detail (SSG/CMS) | Product detail | ✅ Implemented | ✅ Tested |
| 9 | `/contact` | `/contact` | Form (static) | Contact / enquiry form | ✅ Implemented | ✅ Tested |
| 10 | `/404` | `/404` + any unknown path | Error | Custom 404 | ✅ Implemented | ✅ Tested |

**10 routes identified → 10 implemented (6 of them SSG product-detail pages).**

## Per-route detail

### `/` (Home)
- **Sections (top → bottom):** Header → Hero → About (+ animated stats) → Benefit (3 cards) → Ride (video) → Product (3 featured) → Upgrade (coverflow slider) → Testimonial (slider) → FAQ (accordion) → CTA → Footer.
- **Reused components:** `Header`, `Footer`, `SectionHeading`, `Cta`, `ProductCard`.
- **Interactions:** nav menu, stat counters, coverflow slider, testimonial slider, FAQ accordion, hover states.
- **Outgoing links:** `/contact` (Buy Now, Contact Us), `/` (Explore Cycles — reproduces the reference's self-link), `/product` (View Product), `/product/*` (featured cards).

### `/product` (Listing)
- **Sections:** `PageHero` ("Your Next Ride Starts Here") → a "Ride" heading band → 6-up product grid → CTA.
- **Note:** the reference's "Ride" band here contains leftover real-estate placeholder text; FoxBike substitutes coherent cycling copy (see `limitations.md`).
- **Outgoing links:** every card → `/product/<slug>`; CTA → `/contact`.

### `/product/[slug]` (Detail)
- **Sections:** "Project Detail" eyebrow → gallery + info (title, rating, short description, **Book your cycle**, type/price specs) → Product Content paragraphs → Features grid (6) → **Back** → CTA.
- **Outgoing links:** Book your cycle → `/contact`; Back → `/product`.

### `/contact`
- **Sections:** `PageHero` ("Get in Touch with FoxBike Today.") → contact info + form → CTA.
- **Form fields:** Name, Email, "Choose your bicycle" (select), Message, Submit.

### `/404`
- "404" + "Sorry, we cannot find this page" + "Back to home" → `/`.
- Served with HTTP 404 for `/404` and any unknown path.

## Notes on reference link quirks (reproduced faithfully)
- **Buy Now**, **Shop Now**, **Book your cycle**, **Contact Us** all route to `/contact` on the reference — FoxBike matches this.
- **Explore Cycles** links to `/` (home) on the reference — matched.
- The reference has **no** cart, checkout, search, or filter UI (confirmed by full navigation). FoxBike does not fabricate them (see `limitations.md`).
