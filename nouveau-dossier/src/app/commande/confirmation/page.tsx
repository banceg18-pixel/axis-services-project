import { existsSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { BRAND_NAME } from "@/content/brand";
import CheckoutSteps from "@/components/shop/CheckoutSteps";
import CopyButton from "@/components/shop/CopyButton";
import { formatDateTime, formatPrice } from "@/lib/format";
import { quoteShipping } from "@/server/cart";
import { getProductById, getProductByPath } from "@/server/data";
import { getLocationById } from "@/server/locations";
import { getShopIdentity } from "@/server/shop-identity";
import { list } from "@/server/store";
import type { Order } from "@/server/types";

export const metadata: Metadata = {
  title: `Commande confirmée | ${BRAND_NAME}`,
  robots: { index: false },
};

export const dynamic = "force-dynamic";

const PAYMENT_LABELS: Record<string, string> = {
  virement: "Virement bancaire",
  bacs: "Virement bancaire",
  especes: "Espèces au retrait",
  cod: "Espèces au retrait",
  "a-confirmer": "À confirmer avec la boutique",
};
const paymentLabel = (method: string) => PAYMENT_LABELS[method] ?? method;
const BANK_TRANSFER = new Set(["virement", "bacs"]);
const CASH = new Set(["especes", "cod"]);

const STATUS: Record<Order["status"], { label: string; tone: string }> = {
  awaiting_payment: { label: "En attente de paiement", tone: "pending" },
  paid: { label: "Payée", tone: "paid" },
  cancelled: { label: "Annulée", tone: "cancelled" },
};

const COUNTRY_NAMES: Record<string, string> = {
  BE: "Belgique",
  NL: "Pays-Bas",
  DE: "Allemagne",
  LU: "Luxembourg",
  FR: "France",
  ES: "Espagne",
  IT: "Italie",
};

const round2 = (value: number) => Math.round(value * 100) / 100;

/**
 * The line's photo: the catalogue's current one while the article is still
 * sold (its light copy), else the one saved with the order if the file still
 * exists — never a broken image.
 */
function lineImage(line: Order["cart"]["lines"][number]): string | null {
  const product = getProductByPath(line.path) ?? getProductById(line.productId);
  const cover = product?.images?.[0];
  if (cover) return cover.cardWebp ?? cover.src;
  if (!line.image) return null;
  if (!line.image.startsWith("/")) return line.image;
  return existsSync(path.join(process.cwd(), "public", decodeURI(line.image))) ? line.image : null;
}

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; mail?: string }>;
}) {
  const { reference, mail } = await searchParams;
  const order = reference
    ? (list<Order>("orders").find((o) => o.reference.toUpperCase() === reference.toUpperCase()) ?? null)
    : null;

  if (!order) {
    return (
      <div className="shop">
        <div className="shop__container order-done">
          <div className="checkout-empty">
            <p className="checkout-empty__title">Commande introuvable</p>
            <p>Nous n&rsquo;avons trouvé aucune commande pour cette référence.</p>
            <div className="checkout-empty__actions">
              <Link className="checkout-btn checkout-btn--primary" href="/boutique/">
                Retour à la boutique
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const shop = await getShopIdentity();
  const beneficiary = shop.beneficiary || shop.companyName;
  const { customer, cart } = order;
  const pickup = order.delivery.pickupLocationId ? getLocationById(order.delivery.pickupLocationId) : null;
  const status = STATUS[order.status] ?? STATUS.awaiting_payment;
  const transfer = BANK_TRANSFER.has(order.payment.method) && order.status === "awaiting_payment" && shop.iban;

  const goods = round2(cart.lines.reduce((sum, line) => sum + line.lineTotal, 0));
  const itemCount = cart.lines.reduce((sum, line) => sum + line.quantity, 0);
  // The order keeps shipping and fees as one amount; the grid splits it again
  // when it still gives the same total (it always does unless tariffs changed).
  const quote = quoteShipping(goods, order.delivery.method, customer.country);
  const split = round2(quote.total) === round2(cart.totals.shipping);
  const deliveryLabel = order.delivery.method === "pickup" ? "Retrait en boutique" : quote.carrier;
  const destination = [
    [customer.postalCode, customer.city].filter(Boolean).join(" "),
    customer.country ? (COUNTRY_NAMES[customer.country] ?? customer.country) : null,
  ]
    .filter(Boolean)
    .join(", ");
  const invoiceUrl = `/api/orders/${encodeURIComponent(order.reference)}/invoice/`;

  return (
    <div className="shop">
      <div className="shop__container order-done">
        <CheckoutSteps current={3} />

        <section className="order-done__hero">
          <span className="order-done__icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="30" height="30">
              <path d="M8 16.5l5.5 5.5L24.5 10" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h1 className="checkout-title">Merci pour votre commande&nbsp;!</h1>
          <p className="order-done__lead">
            Votre commande <strong className="order-done__ref">{order.reference}</strong> du {formatDateTime(order.createdAt)} a bien été
            enregistrée.
          </p>
          <p className="order-done__mail">
            {mail === "sent" ? (
              <>
                Un e-mail de confirmation avec votre facture a été envoyé à <strong>{customer.email}</strong>.
              </>
            ) : mail === "failed" ? (
              <>
                L&rsquo;e-mail de confirmation n&rsquo;a pas pu être envoyé ; nous reviendrons vers vous à
                l&rsquo;adresse <strong>{customer.email}</strong>.
              </>
            ) : (
              <>Conservez cette référence : rappelez-la dans tout échange avec nous.</>
            )}
          </p>
        </section>

        <div className="checkout-layout">
          <div className="order-done__main">
            {transfer ? (
              <section className="checkout-card order-pay" aria-labelledby="order-pay-title">
                <h2 id="order-pay-title">Réglez votre commande par virement</h2>
                <p className="order-pay__intro">
                  Merci d&rsquo;effectuer le virement dans les <strong>48 heures</strong>, en indiquant la
                  référence de commande en communication.
                </p>
                <dl className="bank-details">
                  <div className="bank-details__row bank-details__row--key">
                    <dt>Montant</dt>
                    <dd>
                      <span>{formatPrice(cart.totals.total)}</span>
                      <CopyButton value={cart.totals.total.toFixed(2).replace(".", ",")} label="le montant" />
                    </dd>
                  </div>
                  <div className="bank-details__row bank-details__row--key">
                    <dt>Communication</dt>
                    <dd>
                      <span>{order.reference}</span>
                      <CopyButton value={order.reference} label="la communication" />
                    </dd>
                  </div>
                  <div className="bank-details__row">
                    <dt>IBAN</dt>
                    <dd>
                      <span className="bank-details__mono">{shop.iban}</span>
                      <CopyButton value={shop.iban.replace(/\s+/g, "")} label="l’IBAN" />
                    </dd>
                  </div>
                  {shop.bic ? (
                    <div className="bank-details__row">
                      <dt>BIC / SWIFT</dt>
                      <dd>
                        <span className="bank-details__mono">{shop.bic}</span>
                        <CopyButton value={shop.bic} label="le BIC" />
                      </dd>
                    </div>
                  ) : null}
                  {beneficiary ? (
                    <div className="bank-details__row">
                      <dt>Bénéficiaire</dt>
                      <dd>
                        <span>{beneficiary}</span>
                      </dd>
                    </div>
                  ) : null}
                  {shop.bankName ? (
                    <div className="bank-details__row">
                      <dt>Banque</dt>
                      <dd>
                        <span>
                          {shop.bankName}
                          {shop.bankCountry ? ` (${shop.bankCountry})` : ""}
                        </span>
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </section>
            ) : CASH.has(order.payment.method) ? (
              <p className="checkout-alert" data-tone="info">
                Vous réglerez votre commande en espèces au moment du retrait.
              </p>
            ) : order.status === "awaiting_payment" ? (
              <p className="checkout-alert" data-tone="info">
                Nous vous recontactons à l&rsquo;adresse <strong>{customer.email}</strong> pour convenir du
                règlement.
              </p>
            ) : null}

            <section className="checkout-card" aria-labelledby="order-items-title">
              <h2 id="order-items-title">
                Articles commandés <small>({itemCount})</small>
              </h2>
              <ul className="summary-lines summary-lines--large">
                {cart.lines.map((line) => {
                  const image = lineImage(line);
                  return (
                    <li key={line.path}>
                      <Link className="summary-lines__media" href={line.path} tabIndex={-1} aria-hidden="true">
                        {image ? <img src={image} alt="" width={64} height={64} loading="lazy" /> : null}
                        <span className="summary-lines__qty">{line.quantity}</span>
                      </Link>
                      <span className="summary-lines__name">
                        <Link href={line.path}>{line.name}</Link>
                        <small>
                          {line.quantity} × {formatPrice(line.unitPrice)}
                        </small>
                      </span>
                      <span className="summary-lines__price">{formatPrice(line.lineTotal)}</span>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* Anyone holding the reference can open this page: the town only,
                never the street, the phone or the name. */}
            <section className="checkout-card order-info" aria-labelledby="order-delivery-title">
              <h2 id="order-delivery-title">{order.delivery.method === "pickup" ? "Retrait" : "Livraison"}</h2>
              <p>
                <strong>{deliveryLabel}</strong>
                <br />
                {order.delivery.method === "pickup"
                  ? pickup
                    ? `${pickup.title} — ${pickup.zipcode} ${pickup.city}`
                    : "Dans notre boutique"
                  : destination}
              </p>
            </section>
          </div>

          <aside className="order-summary" aria-labelledby="order-summary-title">
            <div className="order-summary__head">
              <h2 id="order-summary-title">Récapitulatif</h2>
              <span className="order-status" data-tone={status.tone}>
                {status.label}
              </span>
            </div>

            <dl className="order-summary__rows">
              <div>
                <dt>Référence</dt>
                <dd>{order.reference}</dd>
              </div>
              <div>
                <dt>Paiement</dt>
                <dd>{paymentLabel(order.payment.method)}</dd>
              </div>
              <div>
                <dt>
                  Sous-total <small>({itemCount} article{itemCount > 1 ? "s" : ""})</small>
                </dt>
                <dd>{formatPrice(goods)}</dd>
              </div>
              {split ? (
                <>
                  <div>
                    <dt>{deliveryLabel}</dt>
                    <dd>{quote.shipping === 0 ? <span className="order-summary__free">Offerte</span> : formatPrice(quote.shipping)}</dd>
                  </div>
                  {quote.adminFee > 0 ? (
                    <div>
                      <dt>Frais administratifs</dt>
                      <dd>{formatPrice(quote.adminFee)}</dd>
                    </div>
                  ) : null}
                </>
              ) : (
                <div>
                  <dt>Livraison et frais</dt>
                  <dd>{formatPrice(cart.totals.shipping)}</dd>
                </div>
              )}
            </dl>

            <div className="order-summary__total">
              <span>Total TTC</span>
              <strong>{formatPrice(cart.totals.total)}</strong>
            </div>

            <div className="order-summary__actions">
              <a className="checkout-btn checkout-btn--ghost checkout-btn--block" href={invoiceUrl} target="_blank" rel="noopener">
                <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                  <path
                    d="M11.5 2.5H6A1.5 1.5 0 0 0 4.5 4v12A1.5 1.5 0 0 0 6 17.5h8a1.5 1.5 0 0 0 1.5-1.5V6.5l-4-4zM11.5 2.5v4h4M7.5 11h5M7.5 14h5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Voir ma facture (PDF)
              </a>
              <Link className="checkout-btn checkout-btn--primary checkout-btn--block" href="/boutique/">
                Continuer mes achats
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
