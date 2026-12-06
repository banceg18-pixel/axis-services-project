"use client";

import { useEffect } from "react";

/**
 * Brings the source sites' JavaScript widgets back to life inside the markup
 * the crawl captured.
 *
 * The extractor kept each page's HTML but not its <script> tags, and injected
 * HTML never executes scripts anyway. Three families of component were left
 * inert, and they are the ones that look "broken":
 *
 *   - Swiper carousels (product galleries, related products, logo strips):
 *     without the library the slides stay stacked, overflow their track, or
 *     collapse to zero height.
 *   - Bootstrap tab panes (product description / details / brand): the CSS
 *     hides every pane but `.active`, and nothing switched the active one.
 *   - Bootstrap collapses (FAQ accordions, filter panels).
 *
 * Swiper is loaded lazily, and only on pages that actually contain a track.
 */

interface TrackSpec {
  selector: string;
  options: Record<string, unknown>;
}

/** Slides-per-view for the product/logo carousels, by breakpoint. */
const CAROUSEL_BREAKPOINTS = {
  0: { slidesPerView: 2, spaceBetween: 8 },
  576: { slidesPerView: 2, spaceBetween: 12 },
  768: { slidesPerView: 3, spaceBetween: 16 },
  1024: { slidesPerView: 4, spaceBetween: 16 },
  1400: { slidesPerView: 5, spaceBetween: 16 },
};

const TRACKS: TrackSpec[] = [
  // Product page: the large image viewer — one slide at a time.
  {
    selector: ".product-images-large.swiper, .images-container .swiper.product-images-large",
    options: { slidesPerView: 1, spaceBetween: 0, loop: false },
  },
  // Product page: the thumbnail strip.
  {
    selector: ".product-images.js-qv-product-images, #product-images-thumbs",
    options: { slidesPerView: "auto", spaceBetween: 8, watchOverflow: true },
  },
  // Product / category carousels and the marketplace's "same category" strip.
  {
    selector: ".products-grid.swiper, .swiper-default-carousel, .swiper-products-carousel",
    options: { breakpoints: CAROUSEL_BREAKPOINTS, watchOverflow: true },
  },
  // Auction platform galleries.
  {
    selector: ".auction-gallery .swiper, .lot-gallery .swiper",
    options: { slidesPerView: 1, watchOverflow: true },
  },
];

/** `gwk-slider--spv-5` → five slides per view on the WordPress sliders. */
function wordpressSliderOptions(element: Element): Record<string, unknown> {
  const perView = Number(
    (element.className.match(/gwk-slider--spv-(\d+)/) ?? [])[1] ?? 4
  );
  return {
    spaceBetween: 24,
    watchOverflow: true,
    breakpoints: {
      0: { slidesPerView: Math.min(2, perView) },
      768: { slidesPerView: Math.min(3, perView) },
      1024: { slidesPerView: perView },
    },
  };
}

function navigationFor(element: Element): Record<string, unknown> {
  const root = element.closest("section, .gallery-container, .block-content") ?? element;
  const next = root.querySelector(".swiper-button-next");
  const prev = root.querySelector(".swiper-button-prev");
  const pagination = root.querySelector(".swiper-pagination, .gwk-slider__pagination");
  const options: Record<string, unknown> = {};
  if (next && prev) options.navigation = { nextEl: next, prevEl: prev };
  if (pagination) options.pagination = { el: pagination, clickable: true };
  return options;
}

/** Bootstrap-style tabs, without pulling in Bootstrap's JavaScript. */
function wireTabs(root: ParentNode): () => void {
  const triggers = [
    ...root.querySelectorAll<HTMLElement>(
      '[data-bs-toggle="tab"], [data-toggle="tab"], .nav-tabs .nav-link, .tabs .nav-link'
    ),
  ];
  const onClick = (event: Event) => {
    const trigger = event.currentTarget as HTMLElement;
    const target =
      trigger.getAttribute("href") ??
      trigger.getAttribute("data-bs-target") ??
      trigger.getAttribute("data-target");
    if (!target || !target.startsWith("#")) return;
    const pane = document.querySelector(target);
    if (!pane) return;

    event.preventDefault();
    const group = trigger.closest(".nav, .nav-tabs, .tabs") ?? document;
    for (const other of group.querySelectorAll(".nav-link, [data-bs-toggle='tab']")) {
      other.classList.remove("active");
      other.setAttribute("aria-selected", "false");
    }
    trigger.classList.add("active");
    trigger.setAttribute("aria-selected", "true");

    const container = pane.parentElement;
    if (container) {
      for (const other of container.children) other.classList.remove("active", "show", "in");
    }
    pane.classList.add("active", "show", "in");
  };

  for (const trigger of triggers) trigger.addEventListener("click", onClick);
  return () => {
    for (const trigger of triggers) trigger.removeEventListener("click", onClick);
  };
}

/** Bootstrap-style collapses (FAQ accordions, filter panels). */
function wireCollapses(root: ParentNode): () => void {
  const triggers = [
    ...root.querySelectorAll<HTMLElement>('[data-bs-toggle="collapse"], [data-toggle="collapse"]'),
  ];
  const onClick = (event: Event) => {
    const trigger = event.currentTarget as HTMLElement;
    const target =
      trigger.getAttribute("data-bs-target") ??
      trigger.getAttribute("data-target") ??
      trigger.getAttribute("href");
    if (!target || !target.startsWith("#")) return;
    const panel = document.querySelector(target);
    if (!panel) return;
    event.preventDefault();
    const open = panel.classList.toggle("show");
    trigger.classList.toggle("collapsed", !open);
    trigger.setAttribute("aria-expanded", String(open));
  };
  for (const trigger of triggers) trigger.addEventListener("click", onClick);
  return () => {
    for (const trigger of triggers) trigger.removeEventListener("click", onClick);
  };
}

export default function LegacyWidgets() {
  useEffect(() => {
    const main = document.querySelector("main");
    if (!main) return;

    const cleanups: (() => void)[] = [wireTabs(main), wireCollapses(main)];
    let cancelled = false;
    const instances: { destroy: (a?: boolean, b?: boolean) => void }[] = [];

    const hasTrack = main.querySelector(".swiper-wrapper");
    if (hasTrack) {
      void (async () => {
        let Swiper: new (
          el: Element,
          options: Record<string, unknown>
        ) => { destroy: (a?: boolean, b?: boolean) => void };
        let modules: unknown[];
        try {
          // Swiper 11 ships the constructor and the modules from two entry
          // points; importing the modules from "swiper" yields `undefined`
          // and the constructor then throws on every track.
          const [core, mods] = await Promise.all([import("swiper"), import("swiper/modules")]);
          Swiper = core.default as never;
          modules = [mods.Navigation, mods.Pagination, mods.A11y];
        } catch (error) {
          console.warn("[LegacyWidgets] Swiper indisponible", error);
          return; // a missing bundle must never take the page down
        }
        if (cancelled) return;

        const seen = new Set<Element>();
        const build = (element: Element, options: Record<string, unknown>) => {
          if (seen.has(element)) return;
          if (!element.querySelector(".swiper-wrapper")) return;
          seen.add(element);
          try {
            instances.push(
              new Swiper(element, {
                modules,
                slidesPerView: 1,
                ...navigationFor(element),
                ...options,
              })
            );
          } catch (error) {
            console.warn("[LegacyWidgets] carrousel ignoré", element.className, error);
          }
        };

        for (const track of TRACKS) {
          for (const element of main.querySelectorAll(track.selector)) {
            build(element, track.options);
          }
        }
        for (const element of main.querySelectorAll(".gwk-slider")) {
          build(element, wordpressSliderOptions(element));
        }
        // Anything left with a track still deserves to slide.
        for (const element of main.querySelectorAll(".swiper, .swiper-container")) {
          build(element, { slidesPerView: "auto", spaceBetween: 12, watchOverflow: true });
        }
      })();
    }

    return () => {
      cancelled = true;
      for (const cleanup of cleanups) cleanup();
      for (const instance of instances) {
        try {
          instance.destroy(true, true);
        } catch {
          /* already gone */
        }
      }
    };
  }, []);

  return null;
}
