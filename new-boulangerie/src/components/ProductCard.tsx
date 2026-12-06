import Link from "next/link";
import Picture from "./Picture";
import { categoryBySlug } from "@/data/categories";
import type { Product } from "@/data/products";
import { content } from "@/data/content";
import { formatPrice } from "@/lib/price";
import s from "./ProductCard.module.css";

/** Framer component "Product Card" (variants = category colors). The whole card links to the product page. */
export default function ProductCard({ product, sizes }: { product: Product; sizes: string }) {
  const cat = categoryBySlug(product.category)!;
  return (
    <Link
      href={`/framer-commerce/${product.slug}`}
      className={s.card}
      style={{ "--card": cat.color, "--accent": cat.accent } as React.CSSProperties}
    >
      <div className={s.container}>
        <div className={s.thumb}>
          <div className={s.img}>
            <Picture name={product.cardImage} alt={product.name} sizes={sizes} />
          </div>
          <div className={s.tag}><p className="t-small">{cat.label}</p></div>
        </div>
        <div className={s.contents}>
          <h3 className={`t-h4 ${s.title}`}>{product.name}</h3>
          <div className={s.bottom}>
            <div className={s.price}>
              <p className={`t-lead ${s.gold}`}>{formatPrice(product.price)}</p>
            </div>
            <div className={s.button}>
              <p className="t-label" aria-hidden="true">{content.productCard.cta}</p>
              <div className={s.hover}><p className={`t-label ${s.cta}`}>{content.productCard.cta}</p></div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
