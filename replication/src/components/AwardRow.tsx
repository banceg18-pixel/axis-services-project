import Reveal from "./Reveal";
import type { awards as awardsType } from "@/data/content";

type Award = (typeof awardsType)[number];

export default function AwardRow({
  award,
  delay = 0,
}: {
  award: Award;
  delay?: number;
}) {
  return (
    <Reveal delay={delay}>
      <div className="grid grid-cols-2 md:grid-cols-[1.2fr_1.4fr_1.8fr_0.4fr] gap-4 md:gap-8 items-start py-7 border-b border-line">
        <h3 className="font-black uppercase text-lg md:text-2xl tracking-tight">
          {award.name}
        </h3>
        <p className="text-muted text-sm md:text-base">{award.org}</p>
        <p className="text-muted text-sm md:text-base">{award.description}</p>
        <p className="font-semibold text-right md:text-left">{award.year}</p>
      </div>
    </Reveal>
  );
}
