import { Container } from "@/components/ui";
import Reveal from "@/components/Reveal";
import type { Stat } from "@/lib/types";

export default function Stats({ stats }: { stats: Stat[] }) {
  return (
    <section className="py-14 md:py-20">
      <Container>
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 80} className="text-center">
              <div className="tnum t-display-lg text-primary">{s.value}</div>
              <div className="t-label mt-2 text-ink-muted">{s.label}</div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
