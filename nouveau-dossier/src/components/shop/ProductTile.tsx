import Link from "next/link";
import AddToCartButton from "./AddToCartButton";
import { formatNumber, formatPrice } from "@/lib/format";
import type { Product } from "@/server/types";

/** "(24 carats)" stays on one line. */
const unbroken = (value: string) =>
  value.replace(/\([^)]*\)/g, (group) => group.replace(/ /g, " "));

export default function ProductTile({ product }: { product: Product }) {
  const inStock = (product.quantity ?? 0) > 0;
  // The tile shows the cover at ~200 px: its 480 px WebP copy (server/data.ts).
  const cover = (product.images && product.images[0]) ?? null;
  const quality = product.features?.["État"];
  const purity = product.features?.["Pureté"];
  // Same wording as the invoice (server/invoice.ts), from the same tax rate.
  const vat = product.taxRate ? `${formatNumber(product.taxRate)} % incluse` : "Exonérée";
  const canOrder = Boolean(product.active && product.availableForOrder);

  return (
    <li className="product-tile">
      <Link href={product.path} className="product-tile__media" tabIndex={-1} aria-hidden="true">
        {cover ? (
          <picture>
            {cover.cardWebp ? <source srcSet={cover.cardWebp} type="image/webp" /> : null}
            <img
              src={cover.src}
              alt=""
              loading="lazy"
              width={250}
              height={250}
            />
          </picture>
        ) : null}
      </Link>
      <div className="product-tile__body">
        <Link href={product.path} className="product-tile__title">
          <h3 className="product-tile__name">{product.name}</h3>
        </Link>
        <dl className="product-tile__specs">
          {quality ? (
            <div>
              <dt>Qualité</dt>
              <dd>{quality}</dd>
            </div>
          ) : null}
          {purity ? (
            <div>
              <dt>Pureté</dt>
              <dd>{unbroken(purity)}</dd>
            </div>
          ) : null}
          <div>
            <dt>TVA</dt>
            <dd>{vat}</dd>
          </div>
        </dl>
        <div className="product-tile__footer">
          <div className="product-tile__buy">
            <span className="product-tile__price">{formatPrice(product.price)}</span>
            <span className="product-tile__stock" data-tone={inStock ? "in" : "out"}>
              <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
                <circle cx="8" cy="8" r="8" fill="currentColor" />
                {inStock ? (
                  <path d="M4.5 8.3l2.3 2.3 4.7-5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                ) : (
                  <path d="M8 4.5V8l2.3 1.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                )}
              </svg>
              {inStock ? `${formatNumber(product.quantity)} en stock` : "Sur commande"}
            </span>
          </div>
          <AddToCartButton productPath={product.path} productName={product.name} disabled={!canOrder} />
        </div>
      </div>
    </li>
  );
}
