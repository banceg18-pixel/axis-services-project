import ArrowButton from '@/components/ui/ArrowButton';
import BandReveal from '@/components/ui/BandReveal';
import BulletList from '@/components/ui/BulletList';
import Highlight from '@/components/ui/Highlight';
import Reveal from '@/components/ui/Reveal';
import RotatingGlobe from '@/components/ui/RotatingGlobe';
import { getContent, type Content } from '@/content';
import { expertisePath } from '@/data/services';
import type { Locale } from '@/i18n/config';
import { href } from '@/lib/href';
import { cn } from '@/lib/cn';

type Item = Content['expertise'][number];

/**
 * One cell of the grid: number, title and summary; on desktop the feature
 * list and button sit 40px lower at zero opacity and slide up on hover — the
 * cell clips the overflow. The text reveals on its own, `delay` seconds
 * after it scrolls into view.
 */
function Cell({
  item,
  className,
  learnMore,
  pageHref,
  delay,
}: {
  item: Item;
  className?: string;
  learnMore: string;
  pageHref: string;
  delay: number;
}) {
  return (
    <div
      className={cn(
        'group relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-ink/50 p-5 tb:min-h-0 tb:p-8 dk:p-10',
        className,
      )}
    >
      <Reveal y={24} delay={delay}>
        <span className="label">{item.number}</span>
        <h3 className="mt-3 font-display text-[24px] font-semibold leading-[1.1] tracking-[-0.03em] text-white dk:mt-4 dk:text-[clamp(26px,2.3vw,38px)]">
          {item.title}
        </h3>
        <p className="mt-3 max-w-[460px] text-body text-grey-light dk:mt-4 dk:text-[16px] dk:leading-[1.6]">
          {item.body}
        </p>
      </Reveal>

      <div className="mt-6 transition-all duration-500 ease-strata dk:mt-0 dk:translate-y-10 dk:opacity-0 dk:group-hover:translate-y-0 dk:group-hover:opacity-100 dk:group-focus-within:translate-y-0 dk:group-focus-within:opacity-100">
        <BulletList items={item.bullets} />
        <ArrowButton href={pageHref} size="md" className="mt-5">
          {learnMore}
        </ArrowButton>
      </div>
    </div>
  );
}

const sentence = 'font-display text-[clamp(28px,2.6vw,44px)] font-semibold leading-[1.1] tracking-[-0.035em] text-white';

/**
 * "Our expertise", sized on the screen from 768px. Its first screen (under
 * the navbar) is an introductory sentence — uncovered by the white-and-green
 * band, 22% of the screen — over the grid's first row; the second screen is
 * the second row over a closing sentence, as tall as the intro. Each screen
 * starts with a `data-snap` stop (see <SnapSteps>), and the dotted globe
 * turns on the right, half in each row. The rows split 45/55, then 55/45.
 * Below 768px the cells simply stack.
 */
export default function Expertise({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const { intro, highlight, outro, outroHighlight, learnMore } = t.home.expertise;
  const rows: Item[][] = [];
  for (let i = 0; i < t.expertise.length; i += 2) rows.push(t.expertise.slice(i, i + 2));

  return (
    <section data-snap className="section relative pt-20 tb:pt-0">
      <div className="container narrow">
        {/* the intro takes 22% of the screen, each row what's left of it under the navbar */}
        <div className="mb-10 tb:mb-0 tb:flex tb:h-[calc(var(--screen-h)*0.22)] tb:items-end tb:pb-[5vh]">
          <BandReveal className="max-w-[860px]">
            <p className={sentence}>
              <Highlight text={intro} highlight={highlight} />
            </p>
          </BandReveal>
        </div>

        <div className="relative">
          <Reveal
            y={20}
            delay={0.2}
            className="relative z-10 overflow-hidden rounded-card border border-grey-border"
          >
            {rows.map((row, r) => (
              <div
                key={r}
                className={cn(
                  /* what the intro (22% of the screen) leaves under the navbar */
                  'relative grid grid-cols-1 tb:h-[calc(var(--screen-h)*0.78-var(--nav-h))] tb:min-h-[440px] dk:min-h-0',
                  r % 2 === 0 ? 'tb:grid-cols-[45fr_55fr]' : 'tb:grid-cols-[55fr_45fr]',
                  r < rows.length - 1 && 'border-b border-grey-border',
                )}
              >
                {/* the second row lands right under the navbar, the closing sentence filling the rest */}
                {r > 0 && <span data-snap aria-hidden className="absolute left-0 top-0 hidden dk:block" />}
                {row.map((item, c) => (
                  <Cell
                    key={item.number}
                    item={item}
                    className={cn(c === 0 && row.length > 1 && 'border-b border-grey-border tb:border-b-0 tb:border-r')}
                    learnMore={learnMore}
                    pageHref={href(lang, expertisePath(r * 2 + c))}
                    delay={0.35 + (r * 2 + c) * 0.1}
                  />
                ))}
              </div>
            ))}
          </Reveal>

          {/* centred on the seam between the two rows, half outside the grid on the right */}
          <div aria-hidden className="pointer-events-none absolute right-0 top-1/2 hidden -translate-y-1/2 translate-x-1/2 dk:block">
            <RotatingGlobe size={420} />
          </div>
        </div>

        {/* the closing sentence, as tall as the intro */}
        <div className="mt-10 tb:mt-0 tb:flex tb:h-[calc(var(--screen-h)*0.22)] tb:items-start tb:pt-[5vh]">
          <BandReveal className="max-w-[860px]">
            <p className={sentence}>
              <Highlight text={outro} highlight={outroHighlight} />
            </p>
          </BandReveal>
        </div>
      </div>
    </section>
  );
}
