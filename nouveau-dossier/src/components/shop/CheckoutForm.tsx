"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cartApi, type CartResponse } from "@/lib/cart-client";
import {
  DEFAULT_COUNTRY,
  DELIVERY_COUNTRIES,
  readDeliveryCountry,
  saveDeliveryCountry,
  type DeliveryMethod,
} from "@/lib/delivery";
import { formatPrice } from "@/lib/format";
import type { Location } from "@/server/locations";

const round2 = (value: number) => Math.round(value * 100) / 100;

/** One line under each payment choice (WooCommerce ids included). */
const PAYMENT_HINTS: Record<string, string> = {
  virement: "Nos coordonnées bancaires s’affichent dès la validation de votre commande.",
  bacs: "Nos coordonnées bancaires s’affichent dès la validation de votre commande.",
  especes: "Vous réglez en espèces au moment du retrait.",
  cod: "Vous réglez en espèces au moment du retrait.",
  "a-confirmer": "Nous vous recontactons pour convenir du règlement.",
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Errors = Record<string, string>;

/** The same checks as the order API, run before sending so errors show at once. */
function validate(form: FormData, method: DeliveryMethod): Errors {
  const value = (name: string) => String(form.get(name) ?? "").trim();
  const errors: Errors = {};
  if (!value("firstName")) errors.firstName = "Indiquez votre prénom.";
  if (!value("lastName")) errors.lastName = "Indiquez votre nom.";
  if (!value("email")) errors.email = "Indiquez votre adresse e-mail.";
  else if (!EMAIL.test(value("email"))) errors.email = "Cette adresse e-mail n’est pas valide.";
  const phone = value("phone");
  if (phone && (!/^[0-9 +().\-/]+$/.test(phone) || phone.replace(/\D/g, "").length < 6)) {
    errors.phone = "Ce numéro de téléphone n’est pas valide.";
  }
  if (method === "shipping") {
    if (!value("address")) errors.address = "Indiquez votre adresse.";
    if (!value("postalCode")) errors.postalCode = "Indiquez le code postal.";
    if (!value("city")) errors.city = "Indiquez la ville.";
  } else if (!value("pickupLocationId")) {
    errors.pickupLocationId = "Choisissez une boutique de retrait.";
  }
  return errors;
}

export default function CheckoutForm({
  locations,
  paymentOptions,
}: {
  locations: Location[];
  paymentOptions: Record<DeliveryMethod, { value: string; label: string }[]>;
}) {
  const router = useRouter();
  const [data, setData] = useState<CartResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const [method, setMethod] = useState<DeliveryMethod>("shipping");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  const [payment, setPayment] = useState(paymentOptions.shipping[0]?.value ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [quoting, setQuoting] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const request = useRef(0);

  const pickup = locations.length > 0;
  const payments = paymentOptions[method];

  async function quote(nextMethod: DeliveryMethod, nextCountry: string) {
    const id = ++request.current;
    setQuoting(true);
    try {
      const payload = await cartApi.fetch(nextMethod, nextCountry);
      if (id === request.current) setData(payload);
    } catch {
      if (id === request.current) setFailed(true);
    } finally {
      if (id === request.current) setQuoting(false);
    }
  }

  useEffect(() => {
    const saved = readDeliveryCountry() ?? DEFAULT_COUNTRY;
    setCountry(saved);
    void quote("shipping", saved);
  }, []);

  function changeMethod(next: DeliveryMethod) {
    setMethod(next);
    // Keep the payment choice when the new mode offers it too.
    if (!paymentOptions[next].some((option) => option.value === payment)) {
      setPayment(paymentOptions[next][0]?.value ?? "");
    }
    void quote(next, country);
  }

  function changeCountry(next: string) {
    setCountry(next);
    saveDeliveryCountry(next);
    void quote(method, next);
  }

  /** Clears a field's error as soon as it is corrected. */
  function clearError(name: string) {
    if (!errors[name]) return;
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  function focusFirstError(found: Errors) {
    const first = Object.keys(found)[0];
    const field = first ? formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`) : null;
    field?.focus();
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const form = new FormData(event.currentTarget);
    const found = validate(form, method);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setMessage("Merci de compléter les champs indiqués.");
      focusFirstError(found);
      return;
    }

    setSubmitting(true);
    setMessage(null);
    try {
      const response = await fetch("/api/orders/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(form.entries()),
          deliveryMethod: method,
          country: method === "shipping" ? country : undefined,
          paymentMethod: payment,
        }),
      });
      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        const details: Errors = body?.error?.details ?? {};
        setErrors(details);
        setMessage(body?.error?.message ?? "La commande n’a pas pu être enregistrée.");
        focusFirstError(details);
        setSubmitting(false);
        return;
      }

      // The order consumed the cart: the header counter goes back to zero.
      void cartApi.fetch().catch(() => undefined);
      const mail = body?.email?.sent ? "sent" : body?.email?.error ? "failed" : "skipped";
      router.push(
        `/commande/confirmation/?reference=${encodeURIComponent(body.order.reference)}&mail=${mail}`
      );
      // The button stays in its "sending" state until the next page shows.
    } catch {
      setMessage("Connexion impossible : la commande n’a pas été envoyée. Réessayez.");
      setSubmitting(false);
    }
  }

  if (!data) {
    return failed ? (
      <div className="checkout-empty">
        <p className="checkout-empty__title">Votre panier n&rsquo;a pas pu être chargé.</p>
        <p>Vérifiez votre connexion puis rechargez la page.</p>
      </div>
    ) : (
      <div className="cart-skeleton" aria-busy="true" aria-label="Chargement de votre commande">
        <span />
        <span />
        <span />
      </div>
    );
  }

  if (data.cart.lines.length === 0) {
    return (
      <div className="checkout-empty">
        <p className="checkout-empty__title">Votre panier est vide</p>
        <p>Ajoutez des articles à votre panier pour passer commande.</p>
        <div className="checkout-empty__actions">
          <Link className="checkout-btn checkout-btn--primary" href="/boutique/">
            Découvrir la boutique
          </Link>
        </div>
      </div>
    );
  }

  const { cart, shipping } = data;
  const goods = round2(cart.lines.reduce((sum, line) => sum + line.lineTotal, 0));
  const itemCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  const field = (name: string, extra = "") => ({
    className: `checkout-field${extra ? ` ${extra}` : ""}`,
    "data-invalid": errors[name] ? "true" : undefined,
  });
  const input = (name: string) => ({
    id: `checkout-${name}`,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `checkout-${name}-error` : undefined,
    onInput: () => clearError(name),
  });
  const error = (name: string) =>
    errors[name] ? (
      <p className="checkout-field__error" id={`checkout-${name}-error`}>
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="checkout-layout">
      <form id="checkout-form" ref={formRef} className="checkout-form" onSubmit={submit} noValidate>
        {/* Honeypot: invisible to people, filled by bots (see server/http.ts). */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden />

        <section className="checkout-card" aria-labelledby="checkout-contact">
          <h2 id="checkout-contact">
            <span className="checkout-card__step" aria-hidden="true">1</span>
            Vos coordonnées
          </h2>
          <div className="checkout-grid">
            <div {...field("firstName")}>
              <label htmlFor="checkout-firstName">Prénom</label>
              <input {...input("firstName")} autoComplete="given-name" required />
              {error("firstName")}
            </div>
            <div {...field("lastName")}>
              <label htmlFor="checkout-lastName">Nom</label>
              <input {...input("lastName")} autoComplete="family-name" required />
              {error("lastName")}
            </div>
            <div {...field("email")}>
              <label htmlFor="checkout-email">Adresse e-mail</label>
              <input {...input("email")} type="email" autoComplete="email" inputMode="email" required />
              {error("email")}
            </div>
            <div {...field("phone")}>
              <label htmlFor="checkout-phone">
                Téléphone <span className="checkout-field__optional">(facultatif)</span>
              </label>
              <input {...input("phone")} type="tel" autoComplete="tel" inputMode="tel" />
              {error("phone")}
            </div>
          </div>
        </section>

        <section className="checkout-card" aria-labelledby="checkout-delivery">
          <h2 id="checkout-delivery">
            <span className="checkout-card__step" aria-hidden="true">2</span>
            {pickup ? "Réception" : "Adresse de livraison"}
          </h2>

          {pickup ? (
            <div className="choice-list" role="radiogroup" aria-label="Mode de réception">
              <label className="choice-card" data-checked={method === "shipping" || undefined}>
                <input
                  type="radio"
                  name="deliveryChoice"
                  checked={method === "shipping"}
                  onChange={() => changeMethod("shipping")}
                />
                <span className="choice-card__text">
                  <strong>Livraison à domicile</strong>
                  <small>Envoi discret, scellé et assuré</small>
                </span>
              </label>
              <label className="choice-card" data-checked={method === "pickup" || undefined}>
                <input
                  type="radio"
                  name="deliveryChoice"
                  checked={method === "pickup"}
                  onChange={() => changeMethod("pickup")}
                />
                <span className="choice-card__text">
                  <strong>Retrait en boutique</strong>
                  <small>Dans notre boutique</small>
                </span>
              </label>
            </div>
          ) : null}

          {method === "pickup" ? (
            <div {...field("pickupLocationId")}>
              <label htmlFor="checkout-pickupLocationId">Boutique de retrait</label>
              <select {...input("pickupLocationId")} defaultValue="" onChange={() => clearError("pickupLocationId")}>
                <option value="">Choisissez une boutique…</option>
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.title} — {location.zipcode} {location.city}
                  </option>
                ))}
              </select>
              {error("pickupLocationId")}
            </div>
          ) : (
            <div className="checkout-grid">
              <div {...field("address", "checkout-field--wide")}>
                <label htmlFor="checkout-address">Adresse</label>
                <input {...input("address")} autoComplete="street-address" placeholder="Rue, numéro, boîte" required />
                {error("address")}
              </div>
              <div {...field("postalCode")}>
                <label htmlFor="checkout-postalCode">Code postal</label>
                <input {...input("postalCode")} autoComplete="postal-code" required />
                {error("postalCode")}
              </div>
              <div {...field("city")}>
                <label htmlFor="checkout-city">Ville</label>
                <input {...input("city")} autoComplete="address-level2" required />
                {error("city")}
              </div>
              <div {...field("country", "checkout-field--wide")}>
                <label htmlFor="checkout-country">Pays</label>
                <select
                  id="checkout-country"
                  name="country"
                  autoComplete="country"
                  value={country}
                  onChange={(event) => changeCountry(event.target.value)}
                >
                  {DELIVERY_COUNTRIES.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.name}
                    </option>
                  ))}
                </select>
                {error("country")}
              </div>
            </div>
          )}
        </section>

        <section className="checkout-card" aria-labelledby="checkout-payment">
          <h2 id="checkout-payment">
            <span className="checkout-card__step" aria-hidden="true">3</span>
            Paiement
          </h2>
          <div className="choice-list" role="radiogroup" aria-label="Moyen de paiement">
            {payments.map((option) => (
              <label className="choice-card" key={option.value} data-checked={payment === option.value || undefined}>
                <input
                  type="radio"
                  name="paymentChoice"
                  value={option.value}
                  checked={payment === option.value}
                  onChange={() => {
                    setPayment(option.value);
                    clearError("paymentMethod");
                  }}
                />
                <span className="choice-card__text">
                  <strong>{option.label}</strong>
                  {PAYMENT_HINTS[option.value] ? <small>{PAYMENT_HINTS[option.value]}</small> : null}
                </span>
              </label>
            ))}
          </div>
          {error("paymentMethod")}
        </section>
      </form>

      <aside className="order-summary order-summary--checkout" aria-labelledby="checkout-summary-title" data-updating={quoting || undefined}>
        <div className="order-summary__head">
          <h2 id="checkout-summary-title">Votre commande</h2>
          <Link className="checkout-link" href="/panier/">
            Modifier
          </Link>
        </div>

        <ul className="summary-lines">
          {cart.lines.map((line) => (
            <li key={line.path}>
              <span className="summary-lines__media">
                {line.image ? <img src={line.image} alt="" width={56} height={56} loading="lazy" /> : null}
                <span className="summary-lines__qty" aria-label={`Quantité : ${line.quantity}`}>
                  {line.quantity}
                </span>
              </span>
              <span className="summary-lines__name">{line.name}</span>
              <span className="summary-lines__price">{formatPrice(line.lineTotal)}</span>
            </li>
          ))}
        </ul>

        <dl className="order-summary__rows">
          <div>
            <dt>
              Sous-total <small>({itemCount} article{itemCount > 1 ? "s" : ""})</small>
            </dt>
            <dd>{formatPrice(goods)}</dd>
          </div>
          <div>
            <dt>{method === "pickup" ? "Retrait en boutique" : shipping.carrier}</dt>
            <dd>{shipping.shipping === 0 ? <span className="order-summary__free">Offerte</span> : formatPrice(shipping.shipping)}</dd>
          </div>
          {shipping.adminFee > 0 ? (
            <div>
              <dt>Frais administratifs</dt>
              <dd>{formatPrice(shipping.adminFee)}</dd>
            </div>
          ) : null}
        </dl>

        <div className="order-summary__total">
          <span>Total TTC</span>
          <strong>{formatPrice(round2(goods + shipping.total))}</strong>
        </div>

        {message ? (
          <p className="checkout-alert" data-tone="error" role="alert">
            {message}
          </p>
        ) : null}

        <button
          type="submit"
          form="checkout-form"
          className="checkout-btn checkout-btn--primary checkout-btn--block"
          disabled={submitting || quoting}
          aria-busy={submitting || undefined}
        >
          {submitting ? (
            <>
              <span className="checkout-btn__spinner" aria-hidden="true" />
              Envoi de la commande…
            </>
          ) : (
            "Confirmer la commande"
          )}
        </button>
        <p className="order-summary__legal">
          En confirmant, vous acceptez nos <Link href="/conditions-de-vente/">conditions de vente</Link> et
          notre <Link href="/politique-de-confidentialite/">politique de confidentialité</Link>.
        </p>
      </aside>
    </div>
  );
}
