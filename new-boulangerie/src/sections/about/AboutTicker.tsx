import Ticker from "@/components/Ticker";
import { content } from "@/data/content";
import s from "./AboutTicker.module.css";

/** Framer Ticker: velocity 60 px/s leftward, gap 100, no hover slow-down (docs/audit/about.md). */
export default function AboutTicker() {
  return (
    <section className={s.section} data-section="about-ticker">
      <Ticker speed={60} gap={100}>
        {Array.from({ length: 7 }, (_, i) => <p key={i} className="t-label">{content.about.ticker}</p>)}
      </Ticker>
    </section>
  );
}
