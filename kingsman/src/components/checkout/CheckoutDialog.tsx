"use client";

import type { StripeEmbeddedCheckout } from "@stripe/stripe-js";
import { useEffect, useRef, useState } from "react";
import { WHATSAPP_NUMBER } from "@/content/kingsman";
import { formatPrice, getOffer, type DeliveryId, type OfferId, offerPrice, PROMO, promoApplies } from "@/content/offers";
import { Icon } from "../ui/Icon";
import { Picture } from "../ui/Picture";
import { Modal } from "./Modal";
import styles from "./CheckoutDialog.module.css";

type Step = "summary" | "loading" | "payment" | "unavailable" | "error";

const PK = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;

/**
 * Order window: 1) summary (delivery choice, promo, total, 18+ & terms),
 * 2) Stripe's card form embedded in the page. Without Stripe keys (before the
 * client connects their account) it offers WhatsApp ordering instead.
 */
export function CheckoutDialog({ offerId, promo, onClose }: { offerId: OfferId; promo: boolean; onClose: () => void }) {
  const offer = getOffer(offerId)!;
  const [deliveryId, setDeliveryId] = useState<DeliveryId>(offer.deliveries[0]!.id);
  const [agree, setAgree] = useState(false);
  const [step, setStep] = useState<Step>("summary");
  const mountRef = useRef<HTMLDivElement>(null);
  const checkoutRef = useRef<StripeEmbeddedCheckout | null>(null);

  const delivery = offer.deliveries.find((d) => d.id === deliveryId)!;
  const discounted = promoApplies(offer, promo);
  const product = offerPrice(offer, promo);
  const total = product + delivery.amount;

  useEffect(() => () => checkoutRef.current?.destroy(), []);

  const pay = async () => {
    if (!agree) return;
    if (!PK) {
      setStep("unavailable");
      return;
    }
    setStep("loading");
    try {
      const res = await fetch("/api/checkout/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerId: offer.id, deliveryId, promo, adultAndTerms: agree }),
      });
      if (res.status === 503) {
        setStep("unavailable");
        return;
      }
      const data = (await res.json()) as { clientSecret?: string };
      if (!res.ok || !data.clientSecret) throw new Error("no client secret");
      // Stripe.js (and its fraud-detection frames) is fetched only now, when the
      // visitor actually pays — never on page load.
      const { loadStripe } = await import("@stripe/stripe-js/pure");
      const stripe = await loadStripe(PK);
      if (!stripe) throw new Error("stripe.js");
      checkoutRef.current?.destroy();
      const checkout = await stripe.createEmbeddedCheckoutPage({ clientSecret: data.clientSecret });
      checkoutRef.current = checkout;
      setStep("payment");
      requestAnimationFrame(() => mountRef.current && checkout.mount(mountRef.current));
    } catch {
      setStep("error");
    }
  };

  const waText = encodeURIComponent(
    `Bonjour, je souhaite commander Kingsman Candy : ${offer.name} (${offer.title}), ${delivery.label}${discounted ? `, avec la remise de ${PROMO.percent} %` : ""}. Total : ${formatPrice(total)}.`,
  );

  return (
    <Modal title="Votre commande" onClose={onClose} size={step === "payment" ? "lg" : "md"}>
      {step === "summary" || step === "loading" ? (
        <div className={styles.summary}>
          <div className={styles.item}>
            <div className={styles.thumb} aria-hidden="true">
              <Picture image={{ kind: "media", name: offer.visual.image, alt: "" }} sizes="96px" />
              {offer.visual.count > 1 ? <span className={styles.count}>×{offer.visual.count}</span> : null}
            </div>
            <div className={styles.itemText}>
              <p className={styles.itemName}>Kingsman Candy · {offer.name}</p>
              <p className={styles.itemTitle}>{offer.title}</p>
            </div>
            <p className={styles.itemPrice}>
              {discounted ? <s>{formatPrice(offer.amount)}</s> : null}
              <strong>{formatPrice(product)}</strong>
            </p>
          </div>

          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>{offer.deliveries.length > 1 ? "Mode de réception" : "Réception"}</legend>
            {offer.deliveries.map((d) => (
              <label key={d.id} className={styles.option} data-checked={d.id === deliveryId || undefined}>
                <input type="radio" name="delivery" value={d.id} checked={d.id === deliveryId} onChange={() => setDeliveryId(d.id)} />
                <span className={styles.radio} aria-hidden="true" />
                <span className={styles.optionText}>
                  <strong>{d.label}</strong>
                  <span>{d.detail}</span>
                </span>
                <span className={styles.optionPrice}>{d.amount ? formatPrice(d.amount) : "Gratuit"}</span>
              </label>
            ))}
          </fieldset>

          <dl className={styles.totals}>
            <div>
              <dt>Produit</dt>
              <dd>{formatPrice(offer.amount)}</dd>
            </div>
            {discounted ? (
              <div className={styles.discount}>
                <dt>Remise de bienvenue −{PROMO.percent} %</dt>
                <dd>−{formatPrice(offer.amount - product)}</dd>
              </div>
            ) : null}
            <div>
              <dt>{delivery.needsAddress ? "Livraison" : "Retrait"}</dt>
              <dd>{delivery.amount ? formatPrice(delivery.amount) : "Gratuit"}</dd>
            </div>
            <div className={styles.total}>
              <dt>Total TTC</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>

          <label className={styles.agree}>
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} data-autofocus />
            <span className={styles.box} aria-hidden="true">
              <Icon name="check" size={14} />
            </span>
            <span>
              Je certifie avoir 18 ans ou plus et j&apos;accepte les{" "}
              <a href="/conditions-de-vente/" target="_blank" rel="noopener noreferrer">
                conditions de vente
              </a>
              .
            </span>
          </label>

          <button type="button" className={styles.pay} onClick={pay} disabled={!agree || step === "loading"} aria-busy={step === "loading"}>
            <span className={styles.payShine} aria-hidden="true" />
            <Icon name="shield" size={18} />
            {step === "loading" ? "Ouverture du paiement…" : `Payer par carte · ${formatPrice(total)}`}
          </button>
          <p className={styles.secure}>Paiement sécurisé par Stripe — Visa, Mastercard, CB. Vos données bancaires ne transitent pas par notre site.</p>
          <p className={styles.secure}>Paiement en ligne pour une livraison en France. Hors de France, commandez sur WhatsApp : frais de port selon la destination.</p>
        </div>
      ) : null}

      {step === "payment" ? (
        <div className={styles.payment}>
          <button type="button" className={styles.back} onClick={() => setStep("summary")}>
            ← Modifier la commande
          </button>
          <div ref={mountRef} className={styles.mount} />
        </div>
      ) : null}

      {step === "unavailable" || step === "error" ? (
        <div className={styles.notice}>
          <span className={styles.noticeIcon} aria-hidden="true">
            <Icon name={step === "error" ? "close" : "clock"} size={22} />
          </span>
          <p className={styles.noticeTitle}>
            {step === "error" ? "Le paiement n'a pas pu s'ouvrir." : "Le paiement par carte arrive très bientôt."}
          </p>
          <p className={styles.noticeText}>
            {step === "error"
              ? "Réessayez dans un instant, ou finalisez votre commande avec notre équipe sur WhatsApp."
              : "En attendant, finalisez votre commande en un message : votre récapitulatif est déjà rédigé."}
          </p>
          <a className={styles.pay} href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waText}`} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" size={18} />
            Commander sur WhatsApp · {formatPrice(total)}
          </a>
          <button type="button" className={styles.back} onClick={() => setStep("summary")}>
            ← Retour au récapitulatif
          </button>
        </div>
      ) : null}
    </Modal>
  );
}
