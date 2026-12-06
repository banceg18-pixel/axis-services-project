"use client";
import Ticker from "@/components/Ticker";
import { content } from "@/data/content";
import { useMedia } from "@/lib/useMedia";
import { MQ } from "@/lib/breakpoints";
import s from "./HomeTicker.module.css";

/** framer-1s039c7: 60 px/s leftward, gap 100 / 80 / 60. */
export default function HomeTicker() {
  const tablet = useMedia(MQ.tablet), phone = useMedia(MQ.phone);
  return (
    <section className={s.section} data-section="home-ticker">
      <Ticker speed={60} gap={phone ? 60 : tablet ? 80 : 100}>
        {Array.from({ length: 7 }, (_, i) => <p key={i} className={`t-label ${s.item}`}>{content.home.ticker}</p>)}
      </Ticker>
    </section>
  );
}
