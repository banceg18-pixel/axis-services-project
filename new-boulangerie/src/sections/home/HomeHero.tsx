import Picture from "@/components/Picture";
import FitText from "@/components/FitText";
import ButtonMain from "@/components/ButtonMain";
import { content } from "@/data/content";
import s from "./HomeHero.module.css";

const t = content.home.hero;

/** Sticky hero (framer-1v114nh): no entrance animation, the loader exit reveals it. */
export default function HomeHero() {
  return (
    <section className={s.section} data-section="home-hero">
      <div className={s.bg}><Picture name="hero/home-hero" alt="" priority /></div>
      <div className={s.container}>
        <FitText {...t.fit} as="h1" textClassName={`t-display ${s.title}`}>{t.title}</FitText>
        <div className={s.text}>
          <p className={`t-lead ${s.para}`}>{t.text}</p>
          <ButtonMain label={t.cta.label} href={t.cta.href} />
        </div>
      </div>
    </section>
  );
}
