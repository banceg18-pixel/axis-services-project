import FitText from "@/components/FitText";
import Appear from "@/components/Appear";
import ProductCard from "@/components/ProductCard";
import { content } from "@/data/content";
import { productBySlug } from "@/data/products";
import s from "./HomePopular.module.css";

const t = content.home.popular;
const PB = [100, 50, 0]; // staggered columns (padding-bottom)

export default function HomePopular() {
  return (
    <section className={s.section} data-section="home-popular">
      <div className={s.container}>
        <Appear trigger="view" y={50} ease={[0.44, 0, 0.17, 1]} className={s.title}>
          <FitText {...t.fit} as="h2" textClassName="t-h1">{t.title[0]}<span className={s.gold}>{t.title[1]}</span></FitText>
        </Appear>
        <div className={s.frame}>
          <div className={s.desktop}>
            {t.desktop.map((slug, i) => (
              <Appear key={slug} trigger="view" delay={i * 0.2} className={s.col}>
                <div style={{ paddingBottom: PB[i] }}><ProductCard product={productBySlug(slug)!} sizes="30vw" /></div>
              </Appear>
            ))}
          </div>
          <div className={s.compact}>
            {t.compact.map((slug) => (
              <Appear key={slug} trigger="view" ease={[0.44, 0, 0.1, 1]}>
                <ProductCard product={productBySlug(slug)!} sizes="(max-width: 809px) 100vw, 50vw" />
              </Appear>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
