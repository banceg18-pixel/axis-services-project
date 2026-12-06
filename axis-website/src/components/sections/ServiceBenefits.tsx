import BandReveal from '@/components/ui/BandReveal';
import Reveal from '@/components/ui/Reveal';

/**
 * "What you gain" — the benefits as wide rows between hairlines: number,
 * title set large, then the explanation. Hovering a row slides its title
 * along, turns it green and fills its rule. Stacked below 768px.
 */
export default function ServiceBenefits({ title, items }: { title: string; items: { title: string; body: string }[] }) {
  return (
    <section className="section section-gap">
      <div className="container">
        <BandReveal className="w-fit">
          <h2 className="max-w-[16ch]">{title}</h2>
        </BandReveal>

        <ul className="mt-12 dk:mt-16">
          {items.map((item, i) => (
            <li key={item.title}>
              <Reveal y={24} delay={i * 0.1}>
                <div className="group relative grid gap-3 border-t border-white/10 py-8 tb:grid-cols-[64px_minmax(0,1fr)_minmax(0,1fr)] tb:items-baseline tb:gap-8 dk:py-12">
                  <span
                    aria-hidden
                    className="absolute left-0 right-0 top-[-1px] h-px origin-left scale-x-0 bg-green transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] group-hover:scale-x-100"
                  />
                  <span className="font-mono text-[12px] text-grey-light">0{i + 1}</span>
                  <h3 className="font-display text-[clamp(28px,3.4vw,56px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white transition-[color,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 group-hover:text-green">
                    {item.title}
                  </h3>
                  <p className="max-w-[460px] text-[16px] leading-[1.6] text-grey-light tb:justify-self-end">{item.body}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
