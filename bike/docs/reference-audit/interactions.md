# Interaction inventory

Every interactive element identified on the reference, its real behaviour, and
the FoxBike implementation + test status.

## Navigation
| Element | Behaviour | FoxBike | Tested |
|---------|-----------|---------|--------|
| Logo | → `/` | `Logo` → `/` | ✅ |
| Header nav (desktop): Home, About, Benefit, Ride, Product | Home/Product → routes; About/Benefit/Ride → in-page anchors | same (`nav` data) | ✅ |
| Contact Us button (header) | → `/contact` | same | ✅ |
| Mobile hamburger | opens full-screen overlay menu | `Header` overlay | ✅ |
| Footer "All Pages" / "CMS pages" links | → Home, Product, Product Detail, Contact, 404 | same | ✅ |
| Footer contact info | email → `mailto:`, phone → `tel:`, location → Google Maps | same | ✅ (links present) |
| Footer socials | reference icons | placeholders (documented) | — |

## Product cards
| Element | Behaviour | FoxBike | Tested |
|---------|-----------|---------|--------|
| Card (home featured / listing) | whole card links to `/product/<slug>`; image zoom on hover | `ProductCard` (`<Link>`, hover scale) | ✅ |
| "View Product" | → `/product` | same | ✅ |

## Product detail
| Element | Behaviour | FoxBike | Tested |
|---------|-----------|---------|--------|
| Gallery thumbnails | switch active image | `ProductGallery` (aria-pressed) | ✅ |
| Book your cycle | → `/contact` | same | ✅ |
| Back | → `/product` | same | ✅ |

## Forms
| Element | Behaviour | FoxBike | Tested |
|---------|-----------|---------|--------|
| Contact: Name, Email, Choose your bicycle (select), Message, Submit | validate → submit | `ContactForm` + `/api/contact` (client **and** server validation; real persistence) | ✅ empty/invalid/valid |

The reference submits to Framer's form backend (inaccessible). FoxBike performs
real client + server validation and persists valid submissions to a local JSONL
log; it does **not** claim email delivery (see `limitations.md`).

## Dynamic components
| Component | States / behaviour | FoxBike | Tested |
|-----------|--------------------|---------|--------|
| FAQ accordion | single-open; first open by default; "+" ↔ "×" | `Faq` | ✅ |
| Testimonial slider | 4 slides, prev/next arrows + dots, crossfade | `Testimonial` | ✅ |
| Upgrade coverflow slider | prev/next arrows, cyclic, tilted side slides | `Upgrade` | ✅ |
| Mobile menu overlay | open/close, Escape, scroll-lock, close-on-route-change | `Header` | ✅ |

**No reference element is left inert.** Every link resolves to a real
destination; every control produces a real state change. There is **no** search,
filter, sort, cart, wishlist, or checkout on the reference, so none is faked.
