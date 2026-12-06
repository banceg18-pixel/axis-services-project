"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/animations/gsap";
import { useCheckout } from "@/components/checkout/CheckoutProvider";
import { Icon } from "@/components/ui/Icon";
import { Picture } from "@/components/ui/Picture";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { formatPrice, OFFERS, type Offer, offerPrice, PROMO, promoApplies } from "@/content/offers";
import type { SiteContent } from "@/content/types";
import styles from "./Offers.module.css";

/**
 * The shop (brief 12/10/2026): three offers ordered and paid by card on the
 * page. Cards land in a staggered wave and tilt towards the pointer.
 */
export function Offers({ content }: { content: NonNullable<SiteContent["offers"]> }) {
  const root = useRef<HTMLElement>(null);
  const { open, promo } = useCheckout();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-offer]", root.current);
        gsap.from(cards, {
          autoAlpha: 0,
          y: 90,
          rotate: (i: number) => [-4, 0, 4][i % 3] ?? 0,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current?.querySelector("[data-grid]"), start: "top 82%", once: true },
        });
        gsap.from(root.current!.querySelectorAll("[data-visual] img"), {
          y: 40,
          scale: 0.85,
          duration: 1.4,
          ease: "expo.out",
          stagger: 0.05,
          scrollTrigger: { trigger: root.current?.querySelector("[data-grid]"), start: "top 82%", once: true },
        });
      });
      // pointer tilt (mouse only)
      mm.add(`${MOTION_OK} and (pointer: fine)`, () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-offer]", root.current);
        const handlers = cards.map((card) => {
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.6, ease: "power3.out" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.6, ease: "power3.out" });
          const move = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 7);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 7);
          };
          const leave = () => {
            rx(0);
            ry(0);
          };
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerleave", leave);
          return () => {
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerleave", leave);
          };
        });
        return () => handlers.forEach((off) => off());
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="offres" className={`${styles.section} surface-light`} data-nav-theme="light">
      <div className={styles.halo} aria-hidden="true" />
      <div className="container">
        <SectionHeader eyebrow={content.eyebrow} title={content.title} text={content.text} />
      </div>

      <ul className={styles.grid} data-grid>
        {OFFERS.map((offer) => (
          <OfferCard key={offer.id} offer={offer} promo={promo} onOrder={() => open(offer.id)} />
        ))}
      </ul>

      <ul className={styles.trust}>
        {content.trust.map((t) => (
          <li key={t.label}>
            <Icon name={t.icon} size={20} />
            {t.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

function OfferCard({ offer, promo, onOrder }: { offer: Offer; promo: boolean; onOrder: () => void }) {
  const discounted = promoApplies(offer, promo);
  const price = offerPrice(offer, promo);
  const saving = offer.compareAt ? offer.compareAt - offer.amount : 0;
  return (
    <li className={styles.card} data-offer data-featured={offer.featured || undefined} data-id={offer.id}>
      <div className={styles.cardInner}>
        {offer.badge ? <p className={styles.badge}>{offer.badge}</p> : null}

        <div className={styles.visual} data-visual data-count={offer.visual.count} aria-hidden="true">
          <span className={styles.visualGlow} />
          {Array.from({ length: offer.visual.count }, (_, i) => (
            <Picture
              key={i}
              image={{ kind: "media", name: offer.visual.image, alt: "" }}
              sizes="240px"
              className={styles.piece}
              imgClassName={styles.pieceImg}
            />
          ))}
        </div>

        <div className={styles.body}>
          <p className={styles.name}>{offer.name}</p>
          <h3 className={styles.title}>{offer.title}</h3>
          <p className={styles.desc}>{offer.description}</p>

          <div className={styles.priceRow}>
            <p className={styles.price}>
              {discounted ? <s>{formatPrice(offer.amount)}</s> : null}
              <strong>{formatPrice(price)}</strong>
            </p>
            {discounted ? (
              <span className={styles.chip}>−{PROMO.percent} % appliqué</span>
            ) : saving ? (
              <span className={styles.chip}>Économisez {formatPrice(saving)}</span>
            ) : null}
          </div>
          <p className={styles.delivery}>
            <Icon name="truck" size={16} />
            {offer.deliveryNote}
          </p>

          <ul className={styles.perks}>
            {offer.perks.map((p) => (
              <li key={p}>
                <Icon name="check" size={18} />
                {p}
              </li>
            ))}
          </ul>

          <button type="button" className={styles.order} onClick={onOrder}>
            <span className={styles.orderShine} aria-hidden="true" />
            <span className={styles.orderLabel}>Commander</span>
            <span className={styles.orderArrow} aria-hidden="true">
              <Icon name="arrow" size={16} />
            </span>
            <span className="visually-hidden">
              {" "}
              {offer.name}, {offer.title}, {formatPrice(price)}
            </span>
          </button>
        </div>
      </div>
    </li>
  );
}
