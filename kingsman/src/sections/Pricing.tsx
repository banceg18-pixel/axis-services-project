"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import type { SiteContent } from "@/content/types";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { PillButton } from "@/components/ui/PillButton";
import { SectionHeader } from "@/components/ui/SectionHeader";
import styles from "./Pricing.module.css";

/**
 * Plan header + two joined cards (R19, R20 / K13): the cards converge from
 * (−80, 80) and (0, 80); the product straddles the seam and slides from
 * −88 px to +11 px with the scroll, as measured on the reference.
 */
export function Pricing({ plan, content }: { plan: NonNullable<SiteContent["plan"]>; content: NonNullable<SiteContent["pricing"]> }) {
  const root = useRef<HTMLElement>(null);
  const { product, offer } = content;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const row = q("[data-row]")[0];
        gsap.from(q("[data-left]"), { autoAlpha: 0, x: -80, y: 80, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: row, start: "top 80%", once: true } });
        gsap.from(q("[data-right]"), { autoAlpha: 0, y: 80, duration: 1.1, delay: 0.08, ease: "expo.out", scrollTrigger: { trigger: row, start: "top 80%", once: true } });
        gsap.fromTo(q("[data-object]"), { y: -88 }, { y: 11, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "center center", scrub: 0.8 } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="commander" className={`${styles.section} surface-light`} data-nav-theme="light">
      <div className="container">
        <SectionHeader eyebrow={plan.eyebrow} title={plan.title} text={plan.text} />
      </div>

      <div className={styles.row} data-row>
        <div className={styles.object} aria-hidden="true" style={{ width: product.imageWidth }}>
          <div data-object>
            <div style={{ rotate: `${product.imageRotate}deg` }}>
              <Picture image={product.image} sizes={`${product.imageWidth}px`} />
            </div>
          </div>
        </div>

        <div className={`${styles.card} ${styles.productCard}`} data-left>
          <p className={styles.brand}>{product.brand}</p>
          <p className={styles.brandSub}>{product.brandSub}</p>
          <ul className={styles.items}>
            {product.items.map((it) => (
              <li key={it.name}>
                <Icon name={it.icon} size={18} className={styles.itemIcon} />
                <span className={styles.itemText}>
                  <strong>{it.name}</strong>
                  <span>{it.role}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${styles.card} ${styles.offerCard}`} data-right>
          <p className={styles.offerHead}>
            <span className={styles.offerName}>{offer.name}</span>
            <span className={styles.badge}>{offer.badge}</span>
          </p>
          <p className={styles.kicker}>{offer.kicker}</p>
          <p className={styles.priceLine}>
            <span className={styles.price}>{offer.price}</span>
            {offer.unit || offer.was ? (
              <span className={styles.priceMeta}>
                {offer.unit ? <span>{offer.unit}</span> : null}
                {offer.was ? <s>{offer.was}</s> : null}
              </span>
            ) : null}
          </p>
          {offer.detail ? <p className={styles.detail}>{offer.detail}</p> : null}
          <ul className={styles.perks}>
            {offer.perks.map((p) => (
              <li key={p}>
                <Icon name="check" size={18} className={styles.perkIcon} />
                {p}
              </li>
            ))}
          </ul>
          <div className={styles.cta}>
            <PillButton cta={offer.cta} />
          </div>
          <p className={styles.fineprint}>{offer.fineprint}</p>
        </div>
      </div>
    </section>
  );
}
