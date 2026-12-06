/**
 * Kingsman offers — SINGLE SOURCE OF TRUTH for prices, used both by the page
 * and by the payment API (src/app/api/checkout/route.ts). Amounts are in euro
 * cents. Changing a price here changes it everywhere, including on Stripe.
 *
 * Source: client brief of 12/10/2026 (3 offers, 5 % box promo after 8 s).
 */
import type { MediaName } from "./media.generated";

export type OfferId = "decouverte" | "boite" | "trio";
export type DeliveryId = "livraison" | "retrait" | "offerte";

export type DeliveryOption = {
  id: DeliveryId;
  label: string;
  detail: string;
  amount: number;
  /** a postal address is collected at payment */
  needsAddress: boolean;
  /** delivery estimate shown on Stripe, in business days */
  days?: [number, number];
};

export type Offer = {
  id: OfferId;
  name: string;
  title: string;
  description: string;
  amount: number;
  /** price of the same quantity bought as single boxes, for the saving line */
  compareAt?: number;
  badge?: string;
  featured?: boolean;
  perks: string[];
  deliveries: DeliveryOption[];
  deliveryNote: string;
  visual: { image: MediaName; count: number };
};

export const CURRENCY = "eur";

/** Countries where orders can be paid online and shipped (Stripe address form).
 *  Outside France, shipping is charged per destination: orders go through WhatsApp. */
export const SHIPPING_COUNTRIES = ["FR"] as const;

/** Free pickup for the Découverte offer (client, 15/10/2026). */
export const PICKUP_NOTE = "Gare d'Enghien-les-Bains (95) — rendez-vous convenu sur WhatsApp.";

const free24h: DeliveryOption = {
  id: "offerte",
  label: "Livraison gratuite en 24 h",
  detail: "Colis discret, livré à domicile",
  amount: 0,
  needsAddress: true,
  days: [1, 1],
};

export const OFFERS: Offer[] = [
  {
    id: "decouverte",
    name: "Découverte",
    title: "3 sachets",
    description: "Pour essayer Kingsman Candy.",
    amount: 2000,
    perks: ["3 bonbons en sachets individuels", "Idéal pour une première fois", "Emballage neutre et discret"],
    deliveries: [
      {
        id: "livraison",
        label: "Livraison à domicile",
        detail: "+ 5,00 €",
        amount: 500,
        needsAddress: true,
        days: [2, 3],
      },
      { id: "retrait", label: "Retrait gratuit", detail: PICKUP_NOTE, amount: 0, needsAddress: false },
    ],
    deliveryNote: "Livraison 5 € ou retrait gratuit",
    visual: { image: "sachet-hd", count: 3 },
  },
  {
    id: "boite",
    name: "La Boîte",
    title: "1 boîte · 12 bonbons",
    description: "Le format coffret, pour plusieurs semaines.",
    amount: 5399,
    badge: "Le plus choisi",
    featured: true,
    perks: ["12 bonbons en sachets individuels", "Coffret noir carbone Kingsman", "Livraison offerte"],
    deliveries: [{ ...free24h, label: "Livraison offerte", days: [1, 3] }],
    deliveryNote: "Livraison offerte",
    visual: { image: "box-front", count: 1 },
  },
  {
    id: "trio",
    name: "Le Trio",
    title: "3 boîtes · 36 bonbons",
    description: "La réserve royale, au meilleur prix.",
    amount: 14499,
    compareAt: 3 * 5399,
    badge: "Meilleur prix",
    perks: ["36 bonbons en sachets individuels", "3 coffrets Kingsman", "Livraison gratuite en 24 h"],
    deliveries: [free24h],
    deliveryNote: "Livraison gratuite en 24 h",
    visual: { image: "box-front", count: 3 },
  },
];

/**
 * Promo pop-up: after 8 s of browsing (counted from the first scroll), the
 * visitor is offered 5 % off when ordering a box. Applied server-side.
 */
export const PROMO = {
  percent: 5,
  eligible: ["boite"] as OfferId[],
  delayMs: 8000,
  minScroll: 300,
};

export function getOffer(id: string): Offer | undefined {
  return OFFERS.find((o) => o.id === id);
}

export function promoApplies(offer: Offer, promo: boolean) {
  return promo && PROMO.eligible.includes(offer.id);
}

/** Product price after the optional promo (cents, rounded to the cent). */
export function offerPrice(offer: Offer, promo: boolean) {
  return promoApplies(offer, promo) ? Math.round(offer.amount * (1 - PROMO.percent / 100)) : offer.amount;
}

export function formatPrice(cents: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cents / 100);
}
