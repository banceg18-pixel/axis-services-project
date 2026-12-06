import Picture from "@/components/Picture";
import ButtonMain from "@/components/ButtonMain";
import { content } from "@/data/content";
import s from "./HomeCta.module.css";

const t = content.home.cta;

export default function HomeCta() {
  return (
    <section className={s.section} data-section="home-cta">
      <div className={s.bg}><Picture name="home/cta" alt="" /></div>
      <div className={s.container}>
        <div className={s.box}>
          <div className={s.title}>
            <h2 className={`t-h3 ${s.center}`}>{t.title}</h2>
            <p className={`t-body ${s.center}`}>{t.text}</p>
          </div>
          <ButtonMain label={t.button} tone="pink" />
        </div>
      </div>
    </section>
  );
}
