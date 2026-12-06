"use client";

import { useEffect, useState } from "react";
import { formatPrice, getOffer, offerPrice, PROMO } from "@/content/offers";
import { Picture } from "../ui/Picture";
import { useCheckout } from "./CheckoutProvider";
import { Modal } from "./Modal";
import styles from "./PromoPopup.module.css";

const SEEN_KEY = "kingsman-promo-seen";

/**
 * Brief 12/10/2026: "a promo pop-up on the box if the visitor scrolls more
 * than 8 s on the page, offering 5 % off a box". The clock starts at the first
 * scroll; the pop-up shows once per visit, never over an open order window.
 */
export function PromoPopup() {
  const { promo, claimPromo, open, busy } = useCheckout();
  const [show, setShow] = useState(false);
  const box = getOffer(PROMO.eligible[0]!)!;

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen || promo) return;
    let start = 0;
    let maxY = 0;
    let timer = 0;
    const check = () => {
      if (!start || maxY < PROMO.minScroll) return;
      const left = PROMO.delayMs - (performance.now() - start);
      if (left <= 0) {
        setShow(true);
        cleanup();
      } else if (!timer) {
        timer = window.setTimeout(() => {
          timer = 0;
          check();
        }, left);
      }
    };
    const onScroll = () => {
      if (!start) start = performance.now();
      maxY = Math.max(maxY, window.scrollY);
      check();
    };
    const cleanup = () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return cleanup;
  }, [promo]);

  const dismiss = () => {
    setShow(false);
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  if (!show || busy || promo) return null;

  const accept = () => {
    claimPromo();
    dismiss();
    open(box.id);
  };

  return (
    <Modal title={`−${PROMO.percent} % sur votre boîte Kingsman`} hideTitle onClose={dismiss} tone="dark">
      <div className={styles.promo}>
        <div className={styles.visual} aria-hidden="true">
          <span className={styles.glow} />
          <Picture image={{ kind: "media", name: "box-front", alt: "" }} sizes="260px" imgClassName={styles.box} />
          <span className={styles.badge}>−{PROMO.percent}%</span>
        </div>
        <p className={styles.kicker}>Offre de bienvenue</p>
        <p className={styles.title}>
          −{PROMO.percent} % sur <span className="accent">votre boîte</span>
        </p>
        <p className={styles.text}>
          La boîte de 12 bonbons passe de <s>{formatPrice(box.amount)}</s> à <strong>{formatPrice(offerPrice(box, true))}</strong>, livraison offerte.
          Valable pendant votre visite.
        </p>
        <button type="button" className={styles.cta} onClick={accept} data-autofocus>
          J&apos;en profite
        </button>
        <button type="button" className={styles.later} onClick={dismiss}>
          Non merci
        </button>
      </div>
    </Modal>
  );
}
