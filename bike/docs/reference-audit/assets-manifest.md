# Assets manifest

All media below was retrieved from the reference (`framerusercontent.com`) during
the audit, verified on disk (HTTP 200 + correct MIME/dimensions), and stored
locally under `public/assets/`. The site references **only** these local copies —
no runtime dependency on the reference host remains.

**24 assets identified → 24 retrieved & verified (22 images + 2 videos).**
Fonts are not downloaded as files; they are self-hosted at build time via
`next/font/google` (Mona Sans, Inter).

## Videos

| Original (framerusercontent.com) | Local path | Type | Size | Used in |
|---|---|---|---|---|
| `assets/jEwjvm071b9AD3mQqjaMeuxJrl4.mp4` | `public/assets/videos/hero-cycling.mp4` | video/mp4 | 6.6 MB | Hero background |
| `assets/HR2f6VpVjhZI26LKQC02ZK56awc.mp4` | `public/assets/videos/ride-showcase.mp4` | video/mp4 | 15.1 MB | Ride section |

## Images

| Original (images/…) | Local path | Dim. | Used in |
|---|---|---|---|
| `nfv7xQ11wz1nL540GM0241paOE8.png` | `hero/hero-poster.png` | 1024×969 | Hero video poster |
| `ED0SPz7yWC1OhqupLzss5omJtkE.png` | `hero/hero-kit-pro.png` + `products/stormpeak-pro.png` | 640×857 | Hero "Modern Rider Kit Pro" card; StormPeak Pro product (reference reuses one image for both) |
| `aBYntLJuXRebw3ubjHkGZLflRE.png` | `about/about-rider.png` | 1537×1023 | About section image |
| `Fi7j9Rn7R10vsVkVdI2HiNmn0.png` | `benefit/benefit-1.png` | 640×808 | Benefit card 1 |
| `0FnTNzpL8HL7EwxezH5NfCo8PU.png` | `benefit/benefit-2.png` | 640×808 | Benefit card 2 |
| `TSqqJYVbVUszakGtJRT7f8enx5E.png` | `products/velocity-x-cycle.png` | 640×857 | Velocity X Cycle |
| `C7zFj5JMVCKr2whx00Do1pSKCg.png` | `products/trailnova-x.png` | 640×823 | TrailNova X |
| `EzefMX2BM104SJqDCA1cQlmB8.png` | `products/urbanride-elite.png` | 640×808 | UrbanRide Elite |
| `jyqrfPQArXY9gEpvgJexiSYzS44.png` | `products/ridevolt.png` | — | RideVolt |
| `JRVGd841YYXQUsZx8f6dM6z1yA.png` | `products/urbanvolt-x.png` | — | UrbanVolt X |
| `3IQzToUjdFmwzhmgUa17ltheYs.png` | `products/detail-secondary.png` | 846×1024 | Shared product-detail gallery image 2 + CTA mood |
| `SaA04HKGuk6kPZpPiqza4uJjM.png` | `upgrade/upgrade-main.png` | 365×581 | Upgrade slider |
| `LEUwtRLflpY7q9YXDJqfYto1M.png` | `upgrade/upgrade-wide.png` | 871×581 | Upgrade slider |
| `JPPRr12nfWsbFRavxcuPwBESH4.png` | `upgrade/upgrade-sm-1.png` | 500×333 | Upgrade slider |
| `DtYHdRDC5BzERgCLAupyWcgUVk.png` | `upgrade/upgrade-sm-2.png` | 500×333 | Upgrade slider |
| `pyPDGNXajRWI2e9fcWNafFQSg.png` | `testimonial/person-1.png` | 784×1168 | Testimonial slide 1 |
| `SQcS2onkoTGfUF5XSymu77O21Xs.png` | `testimonial/person-2.png` | 784×1168 | Testimonial slide 2 |
| `8MQTCE0JaiJXDPtRqRQYomQsww.png` | `testimonial/person-3.png` | 784×1168 | Testimonial slide 3 |
| `j4cGnprDRt3mvJhQ5XdwpWaot0.png` | `testimonial/person-4.png` | 784×1168 | Testimonial slide 4 |
| `u6NMWNUJuEzFQxSo6FWGqsDids.svg` | `icons/icon-1.svg` | 24×24 | Circular arrow (left) — reference slider control |
| `XATXWYdjVVFWSEm7Zhq3cmIpI.svg` | `icons/icon-2.svg` | 24×24 | Circular arrow (right) — reference slider control |

> The reference slider-arrow SVGs are retained for provenance; FoxBike renders
> equivalent inline-SVG arrow controls (`ArrowButton`) so they can be themed.

## Notes / restrictions
- Images were downloaded at the reference's served resolution.
- Benefit card 3 reuses `stormpeak-pro.png`; the reference's exact third benefit
  image was not separately isolated during the audit — a real reference image is
  used, logged here for transparency (see `limitations.md`).
- **Licensing:** these are the CycleZone Framer template's stock photos/videos.
  Their licence for production use should be verified by the project owner before
  any public deployment.
