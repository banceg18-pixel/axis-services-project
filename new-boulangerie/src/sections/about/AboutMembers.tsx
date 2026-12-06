import Appear from "@/components/Appear";
import Picture from "@/components/Picture";
import { content } from "@/data/content";
import { team } from "@/data/team";
import s from "./AboutMembers.module.css";

const CARD_EASE = [0.44, 0, 0, 1] as const;

export default function AboutMembers() {
  const card = (i: number) => {
    const m = team[i];
    return (
      <Appear key={m.name} trigger="view" y={80} delay={m.delay} ease={CARD_EASE} className={s.cell}>
        <article className={s.card}>
          <div className={s.inner}>
            <div className={s.photo}><Picture name={m.image} alt={`Portrait — ${m.name}`} sizes="(min-width: 1200px) 30vw, (min-width: 810px) 45vw, 100vw" /></div>
            <div className={s.text}>
              <h3 className={`t-h4 ${s.white}`}>{m.name}</h3>
              <p className={`t-body ${s.white}`}>{m.role}</p>
            </div>
          </div>
        </article>
      </Appear>
    );
  };
  return (
    <section className={s.section} data-section="about-members">
      <div className={s.container}>
        <Appear trigger="view" className={s.heading}>
          <h2 className="t-h1">{content.about.members}</h2>
        </Appear>
        <div className={s.grid}>
          {card(0)}
          {card(1)}
          <div className={s.space} />
          {card(2)}
          <div className={s.space} />
          {card(3)}
        </div>
      </div>
    </section>
  );
}
