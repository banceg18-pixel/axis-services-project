"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import CheckoutSteps from "./CheckoutSteps";
import { cartApi, type CartResponse } from "@/lib/cart-client";
import {
  DEFAULT_COUNTRY,
  DELIVERY_COUNTRIES,
  readDeliveryCountry,
  saveDeliveryCountry,
  type DeliveryMethod,
} from "@/lib/delivery";
import { formatPrice } from "@/lib/format";

const round2 = (value: number) => Math.round(value * 100) / 100;

/**
 * The basket. Every change shows at once (quantities, removed lines) and the
 * server's answer then settles prices, stock limits and shipping: requests
 * leave one after the other (cart-client), and the page takes the last answer
 * once none is pending.
 */
export default function CartView({ pickup }: { pickup: boolean }) {
  const [data, setData] = useState<CartResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [method, setMethod] = useState<DeliveryMethod>("shipping");
  const [country, setCountry] = useState(DEFAULT_COUNTRY);
  // Quantities shown before the server has confirmed them (0 = removed).
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [updating, setUpdating] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const pending = useRef(0);
  const latest = useRef<CartResponse | null>(null);
  const draftsRef = useRef(drafts);
  draftsRef.current = drafts;

  /** Runs a cart request; the last answer is applied once none is left. */
  async function track(request: () => Promise<CartResponse>) {
    pending.current += 1;
    setUpdating(true);
    let failure: string | null = null;
    try {
      latest.current = await request();
    } catch (err) {
      failure = err instanceof Error ? err.message : "Le panier n'a pas pu être mis à jour.";
    }
    pending.current -= 1;
    if (failure) setError(failure);
    if (pending.current > 0) return;

    let settled = latest.current;
    if (failure) {
      // Resynchronise with what the server really holds.
      try {
        settled = await cartApi.fetch(method, country);
      } catch {
        // Keep the last known cart; the error above is already shown.
      }
    }
    if (settled) {
      // A quantity the shop could not honour (stock) is said, not hidden.
      const limited = settled.cart.lines.filter((line) => {
        const wanted = draftsRef.current[line.path];
        return wanted !== undefined && wanted > line.quantity;
      });
      if (limited.length > 0) {
        setNotice(
          limited
            .map((line) => `« ${line.name} » : ${line.quantity} disponible${line.quantity > 1 ? "s" : ""}.`)
            .join(" ")
        );
      }
      setData(settled);
    }
    setDrafts({});
    setUpdating(false);
  }

  useEffect(() => {
    const saved = readDeliveryCountry() ?? DEFAULT_COUNTRY;
    setCountry(saved);
    cartApi
      .fetch("shipping", saved)
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  function changeQuantity(path: string, quantity: number) {
    setError(null);
    setNotice(null);
    setDrafts((current) => ({ ...current, [path]: quantity }));
    void track(() => cartApi.setQuantity(path, quantity, { method, country }));
  }

  function removeLine(path: string) {
    setError(null);
    setNotice(null);
    setDrafts((current) => ({ ...current, [path]: 0 }));
    void track(() => cartApi.remove(path, { method, country }));
  }

  function clearCart() {
    setConfirmClear(false);
    setError(null);
    setNotice(null);
    setDrafts(Object.fromEntries((data?.cart.lines ?? []).map((line) => [line.path, 0])));
    void track(() => cartApi.clear());
  }

  function changeDelivery(nextMethod: DeliveryMethod, nextCountry: string) {
    setMethod(nextMethod);
    setCountry(nextCountry);
    saveDeliveryCountry(nextCountry);
    void track(() => cartApi.fetch(nextMethod, nextCountry));
  }

  if (!data) {
    return (
      <div className="shop__container cart-page">
        <CheckoutSteps current={1} />
        <h1 className="checkout-title">Votre panier</h1>
        {failed ? (
          <div className="checkout-empty">
            <p className="checkout-empty__title">Votre panier n&rsquo;a pas pu être chargé.</p>
            <p>Vérifiez votre connexion puis rechargez la page.</p>
          </div>
        ) : (
          <div className="cart-skeleton" aria-busy="true" aria-label="Chargement du panier">
            <span />
            <span />
            <span />
          </div>
        )}
      </div>
    );
  }

  const { shipping } = data;
  const lines = data.cart.lines
    .map((line) => {
      const quantity = drafts[line.path] ?? line.quantity;
      return { ...line, quantity, lineTotal: round2(line.unitPrice * quantity) };
    })
    .filter((line) => line.quantity > 0);

  if (lines.length === 0) {
    return (
      <div className="shop__container cart-page">
        <CheckoutSteps current={1} />
        <h1 className="checkout-title">Votre panier</h1>
        <div className="checkout-empty">
          <svg viewBox="0 0 48 48" width="56" height="56" aria-hidden="true">
            <path
              d="M6 9h4.5l4.3 20.4a3 3 0 0 0 3 2.4h16.9a3 3 0 0 0 2.9-2.3L41.5 16H12.4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="19" cy="39" r="2.6" fill="currentColor" />
            <circle cx="34" cy="39" r="2.6" fill="currentColor" />
          </svg>
          <p className="checkout-empty__title">Votre panier est vide</p>
          <p>Découvrez nos pièces et lingots d&rsquo;or, d&rsquo;argent et de platine.</p>
          <div className="checkout-empty__actions">
            <Link className="checkout-btn checkout-btn--primary" href="/boutique/achat-or/">
              Acheter de l&rsquo;or
            </Link>
            <Link className="checkout-btn checkout-btn--ghost" href="/boutique/achat-argent/">
              Acheter de l&rsquo;argent
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const goods = round2(lines.reduce((sum, line) => sum + line.lineTotal, 0));
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const freeFrom = method === "shipping" ? shipping.freeFrom : null;
  // "Livraison assurée" / "Livraison recommandée", as the shipping grid names it.
  const shippingLabel = method === "pickup" ? "Retrait en boutique" : shipping.carrier;

  return (
    <div className="shop__container cart-page">
      <CheckoutSteps current={1} />
      <div className="checkout-heading">
        <h1 className="checkout-title">Votre panier</h1>
        <span className="checkout-heading__count">
          {itemCount} article{itemCount > 1 ? "s" : ""}
        </span>
      </div>

      {error ? (
        <p className="checkout-alert" data-tone="error" role="alert">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p className="checkout-alert" data-tone="info" role="status">
          Quantité ajustée au stock disponible — {notice}
        </p>
      ) : null}

      <div className="checkout-layout">
        <section className="cart-items" aria-label="Articles du panier">
          <ul className="cart-items__list">
            {lines.map((line) => (
              <li className="cart-item" key={line.path}>
                <Link className="cart-item__media" href={line.path} tabIndex={-1} aria-hidden="true">
                  {line.image ? <img src={line.image} alt="" width={88} height={88} loading="lazy" /> : null}
                </Link>
                <div className="cart-item__info">
                  <Link className="cart-item__name" href={line.path}>
                    {line.name}
                  </Link>
                  <p className="cart-item__unit">{formatPrice(line.unitPrice)} / pièce</p>
                </div>
                <QuantityStepper
                  name={line.name}
                  value={line.quantity}
                  onChange={(quantity) => changeQuantity(line.path, quantity)}
                />
                <p className="cart-item__total">{formatPrice(line.lineTotal)}</p>
                <button
                  type="button"
                  className="cart-item__remove"
                  onClick={() => removeLine(line.path)}
                  aria-label={`Retirer ${line.name} du panier`}
                  title="Retirer du panier"
                >
                  <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                    <path
                      d="M4 5.5h12M8 5.5V4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v1.5M5.5 5.5l.7 10.1a1.5 1.5 0 0 0 1.5 1.4h4.6a1.5 1.5 0 0 0 1.5-1.4l.7-10.1M8.5 9v4.5M11.5 9v4.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </li>
            ))}
          </ul>

          <div className="cart-items__foot">
            <Link className="checkout-link" href="/boutique/">
              <span aria-hidden="true">←</span> Continuer mes achats
            </Link>
            {confirmClear ? (
              <span className="cart-items__confirm">
                Vider le panier ?
                <button type="button" className="checkout-link checkout-link--danger" onClick={clearCart}>
                  Oui, vider
                </button>
                <button type="button" className="checkout-link" onClick={() => setConfirmClear(false)}>
                  Annuler
                </button>
              </span>
            ) : (
              <button type="button" className="checkout-link checkout-link--muted" onClick={() => setConfirmClear(true)}>
                Vider le panier
              </button>
            )}
          </div>
        </section>

        <aside className="order-summary" aria-labelledby="cart-summary-title" data-updating={updating || undefined}>
          <h2 id="cart-summary-title">Récapitulatif</h2>

          <div className="order-summary__options">
            {pickup ? (
              <div className="checkout-field">
                <label htmlFor="cart-method">Mode de réception</label>
                <select
                  id="cart-method"
                  value={method}
                  onChange={(event) => changeDelivery(event.target.value as DeliveryMethod, country)}
                >
                  <option value="shipping">Livraison à domicile</option>
                  <option value="pickup">Retrait en boutique</option>
                </select>
              </div>
            ) : null}
            {method === "shipping" ? (
              <div className="checkout-field">
                <label htmlFor="cart-country">Pays de livraison</label>
                <select
                  id="cart-country"
                  value={country}
                  onChange={(event) => changeDelivery(method, event.target.value)}
                >
                  {DELIVERY_COUNTRIES.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          <dl className="order-summary__rows">
            <div>
              <dt>
                Sous-total <small>({itemCount} article{itemCount > 1 ? "s" : ""})</small>
              </dt>
              <dd>{formatPrice(goods)}</dd>
            </div>
            <div>
              <dt>{shippingLabel}</dt>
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

          {freeFrom !== null ? (
            goods < freeFrom ? (
              <div className="free-shipping">
                <p>
                  Plus que <strong>{formatPrice(round2(freeFrom - goods))}</strong> pour la livraison offerte.
                </p>
                <span className="free-shipping__bar" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, (goods / freeFrom) * 100)}%` }} />
                </span>
              </div>
            ) : (
              <p className="free-shipping free-shipping--done">Livraison offerte sur cette commande.</p>
            )
          ) : null}

          <Link className="checkout-btn checkout-btn--primary checkout-btn--block" href="/commande/">
            Passer commande
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
              <path d="M4 10h11M11 5.5l4.5 4.5-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>

          <ul className="checkout-assurances">
            <li>Paiement sécurisé par virement bancaire</li>
            <li>Envoi discret, scellé et assuré</li>
            <li>Facture officielle envoyée par e-mail</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}

/** − n + : the number can also be typed, and is sent when the field is left. */
function QuantityStepper({
  name,
  value,
  onChange,
}: {
  name: string;
  value: number;
  onChange: (quantity: number) => void;
}) {
  // What is being typed; otherwise the field shows the quantity itself, so
  // − and + change the number in the same frame as the line total.
  const [typed, setTyped] = useState<string | null>(null);

  function commit() {
    if (typed === null) return;
    setTyped(null);
    const next = Math.trunc(Number(typed));
    if (!typed || !Number.isFinite(next) || next < 1) return;
    const capped = Math.min(999, next);
    if (capped !== value) onChange(capped);
  }

  return (
    <div className="qty-stepper">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label={`Diminuer la quantité de ${name}`}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        value={typed ?? String(value)}
        aria-label={`Quantité de ${name}`}
        onChange={(event) => setTyped(event.target.value.replace(/\D/g, "").slice(0, 3))}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          }
        }}
      />
      <button
        type="button"
        onClick={() => onChange(Math.min(999, value + 1))}
        disabled={value >= 999}
        aria-label={`Augmenter la quantité de ${name}`}
      >
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3.5 8h9M8 3.5v9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
