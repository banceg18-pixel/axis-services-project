import Appear from "@/components/Appear";
import CollectionFilter from "@/components/CollectionFilter";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/data/products";
import { content } from "@/data/content";
import s from "./ShopHero.module.css";

const CARD_EASE = [0.44, 0, 0.04, 1] as const;

/** Shared by /framer-commerce and /style/<slug>: title, filter bar, product grid (docs/audit/shop.md). */
export default function ShopHero({ active, products }: { active: string; products: Product[] }) {
  return (
    <section className={s.section} data-section="shop-hero">
      <div className={s.container}>
        <div className={s.title}>
          <Appear className={s.h1wrap}>
            <h1 className={`t-h1 ${s.h1}`}>{content.shop.title}</h1>
          </Appear>
          <Appear delay={0.2} className={s.filterWrap}>
            <CollectionFilter active={active} />
          </Appear>
        </div>
        <div className={s.grid}>
          {products.map((p, i) => (
            <Appear key={p.slug} delay={0.4 + 0.2 * i} ease={CARD_EASE} className={s.cell}>
              <ProductCard product={p} sizes="(min-width: 1200px) calc((100vw - 120px) / 3), (min-width: 810px) calc((100vw - 84px) / 2), calc(100vw - 44px)" />
            </Appear>
          ))}
        </div>
      </div>
    </section>
  );
}
