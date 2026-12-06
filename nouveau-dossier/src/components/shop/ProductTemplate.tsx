import AddToCartForm from "./AddToCartForm";
import Breadcrumbs, { type Crumb } from "./Breadcrumbs";
import ProductGallery from "./ProductGallery";
import ProductTile from "./ProductTile";
import { getCategoryByPath } from "@/server/data";
import { pickupAvailable } from "@/server/payments";
import { cleanProductCopy } from "@/server/product-copy";
import { relatedProducts } from "@/server/query";
import { formatNumber, formatPrice } from "@/lib/format";
import type { Product } from "@/server/types";

/** The three facts shown under the title, when the product has them. */
const KEY_FACTS = ["Poids", "Pureté", "Métal précieux"];

/**
 * "En stock - Expédié sous 24 à 48h ou retrait sécurisé en bureau": the status
 * is shown by the badge, and the pickup part only when a pickup point exists.
 */
function deliveryNote(product: Product, inStock: boolean): string {
  const raw = (inStock ? product.deliveryInStock : product.deliveryOutStock) ?? "";
  let note = typeof raw === "string" ? raw.replace(/^\s*(?:en stock|sur commande)\s*[-–—:]\s*/i, "").trim() : "";
  note = pickupAvailable()
    ? note.replace(/\ben bureau\b/i, "en boutique")
    : note.replace(/\s+ou retrait\b.*$/i, "");
  if (!note) return inStock ? "Expédition sous 3 à 4 jours ouvrables" : "";
  return note.charAt(0).toUpperCase() + note.slice(1);
}

export default function ProductTemplate({ product }: { product: Product }) {
  const inStock = (product.quantity ?? 0) > 0;
  const related = relatedProducts(product);

  const crumbs: Crumb[] = [{ label: "Boutique", href: "/boutique/" }];
  const segments = (product.path || "").split("/").filter(Boolean).slice(1, -1);
  let walked = "/boutique/";
  for (const segment of segments) {
    walked += `${segment}/`;
    const node = getCategoryByPath(walked);
    crumbs.push({ label: node?.title ?? segment, href: walked });
  }
  crumbs.push({ label: product.name || "Produit", href: null });

  const features = Object.entries(product.features || {}).filter(([, value]) => Boolean(value));
  const keyFacts = KEY_FACTS.flatMap((label) => {
    const value = (product.features || {})[label];
    return value ? [[label === "Métal précieux" ? "Métal" : label, value]] : [];
  });
  const metal = (product.features || {})["Métal précieux"];
  const delivery = deliveryNote(product, inStock);
  // Same tax wording as the product cards and the invoice (server/invoice.ts).
  const taxLine = product.taxRate
    ? `Prix TTC · TVA ${formatNumber(product.taxRate)} % incluse` +
      (product.priceTaxExcluded != null ? ` (${formatPrice(product.priceTaxExcluded)} HT)` : "")
    : "Prix TTC · Exonéré de TVA";
  const description = product.description ? cleanProductCopy(product.description) : null;

  return (
    <div className="shop">
      <div className="shop__container">
        <Breadcrumbs items={crumbs} />

        <div className="product-detail">
          <div className="product-detail__media">
            <ProductGallery images={product.images} name={product.name} />
          </div>

          <div className="product-detail__info">
            <div className="product-detail__tags">
              {metal ? <span className="product-tag product-tag--metal">{metal}</span> : null}
              {product.manufacturer ? <span className="product-tag">{product.manufacturer}</span> : null}
              {product.condition && product.condition !== "Neuf" ? (
                <span className="product-tag">{product.condition}</span>
              ) : null}
            </div>
            <h1>{product.name}</h1>

            {keyFacts.length > 0 ? (
              <dl className="product-keyfacts">
                {keyFacts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="product-buybox">
              <p className="product-buybox__price">{formatPrice(product.price)}</p>
              <p className="product-buybox__tax">{taxLine}</p>

              <div className="product-stock" data-in-stock={inStock}>
                <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
                  <circle cx="8" cy="8" r="8" fill="currentColor" />
                  {inStock ? (
                    <path d="M4.5 8.3l2.3 2.3 4.7-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  ) : (
                    <path d="M8 4.5V8l2.3 1.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  )}
                </svg>
                <div>
                  <strong>
                    {inStock ? `En stock · ${formatNumber(product.quantity)} disponible${product.quantity > 1 ? "s" : ""}` : "Sur commande"}
                  </strong>
                  {delivery ? <span>{delivery}</span> : null}
                </div>
              </div>

              <AddToCartForm
                productPath={product.path}
                minimalQuantity={product.minimalQuantity || 1}
                maxQuantity={product.quantity}
                disabled={!product.availableForOrder || !product.active}
              />

              {/* The shop's own commitments, as stated in its FAQ. */}
              <ul className="product-assurances">
                <li>Envoi discret, scellé et assuré</li>
                <li>Facture officielle envoyée par e-mail</li>
                <li>Paiement sécurisé par virement bancaire</li>
              </ul>
            </div>
          </div>
        </div>

        {description || features.length > 0 ? (
          <div className="product-info">
            {description ? (
              <section className="product-info__description" aria-labelledby="product-description-title">
                <h2 id="product-description-title">Description</h2>
                <div
                  className="product-description"
                  // Source-site copy extracted at crawl time; no user input reaches this.
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              </section>
            ) : null}

            {features.length > 0 ? (
              <aside className="product-specs" aria-labelledby="product-specs-title">
                <h2 id="product-specs-title">Caractéristiques</h2>
                <dl>
                  {features.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </aside>
            ) : null}
          </div>
        ) : null}

        {related.length > 0 ? (
          <section className="product-related" aria-labelledby="product-related-title">
            <h2 id="product-related-title">Vous aimerez aussi</h2>
            <ul className="product-grid">
              {related.map((item) => (
                <ProductTile key={item.path} product={item} />
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
