'use client';

import Image from 'next/image';
import { useEffect, useId, useState } from 'react';
import { motion, useReducedMotion, type Transition } from 'framer-motion';
import ArrowButton from '@/components/ui/ArrowButton';
import BandReveal from '@/components/ui/BandReveal';
import Highlight from '@/components/ui/Highlight';
import Reveal from '@/components/ui/Reveal';
import { getContent, type Content } from '@/content';
import { offerImages, offerVisuals, type OfferVisual } from '@/data/services';
import type { Locale } from '@/i18n/config';
import { blurProps } from '@/lib/blur';
import { cn } from '@/lib/cn';
import { href } from '@/lib/href';

type Offer = Content['offers'][number];
type CardState = 'rest' | 'open' | 'folded';

/* a soft spring that overshoots a touch, as the cards trade their room */
const SPRING: Transition = { type: 'spring', stiffness: 210, damping: 27, mass: 0.9 };
const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]';
/* below 992px the cards stack and open downwards: a resting card, a folded one (its top bar only) */
const STACK_REST = 320;
const STACK_FOLDED = 88;
/* the text keeps one width while its card grows or shrinks, so it never reflows mid-animation */
const TEXT_WIDTH = 'dk:w-[clamp(300px,34vw,500px)]';
const glass = 'border border-white/20 bg-white/15 backdrop-blur-md';

function OfferIcon({ index }: { index: number }) {
  if (index % 2 === 0)
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.7" />
        <path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M19.5 9A8 8 0 0 0 5 7.5M4.5 15A8 8 0 0 0 19 16.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M19.5 4v5h-5M4.5 20v-5h5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Check({ className }: { className?: string }) {
  return (
    <svg width="9" height="7" viewBox="0 0 10 8" fill="none" aria-hidden className={className}>
      <path d="m1 4 2.8 2.8L9 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** the little drawing inside a panel: a mock of what the offer delivers */
function Drawing({ kind, items, shown }: { kind: OfferVisual; items: string[]; shown: boolean }) {
  if (kind === 'search')
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-jet/50">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden>
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.4" />
            <path d="m16 16 5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <span className="h-1.5 flex-1 rounded-full bg-jet/15" />
        </div>
        <div className="rounded-[10px] bg-white/95 p-2.5 text-jet">
          <p className="text-[11px] font-semibold leading-tight">{items[0]}</p>
          <p className="mt-1 text-[10px] leading-none tracking-[1px] text-[#e3a72f]">★★★★★</p>
          <p className="mt-1.5 text-[9.5px] leading-tight text-jet/60">{items[1]}</p>
        </div>
      </div>
    );
  if (kind === 'slots')
    return (
      <div className="flex flex-col gap-1.5">
        {items.map((time, i) => (
          <div
            key={time}
            className={cn(
              'flex items-center justify-between rounded-[8px] px-2.5 py-1.5 text-[11px] font-medium tabular-nums',
              i === 1 ? 'bg-green text-jet' : 'bg-white/90 text-jet/60',
            )}
          >
            {time}
            {i === 1 && <Check />}
          </div>
        ))}
      </div>
    );
  if (kind === 'flow')
    return (
      <div className="flex flex-col gap-1.5">
        {items.map((step) => (
          <div key={step} className="flex items-center gap-2 rounded-[8px] bg-white/90 px-2 py-1.5">
            <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-green text-jet">
              <Check />
            </span>
            <span className="truncate text-[10.5px] font-medium text-jet">{step}</span>
          </div>
        ))}
      </div>
    );
  /* chart: bars rising one after the other, the latest one green, over a target line */
  return (
    <div className="relative flex h-[104px] items-end gap-2 px-1">
      {[36, 52, 44, 68, 90].map((height, i) => (
        <span
          key={i}
          style={{ height: `${height}%`, transitionDelay: shown ? `${420 + i * 70}ms` : '0ms' }}
          className={cn(
            'flex-1 origin-bottom rounded-t-[5px] transition-transform duration-700',
            EASE,
            i === 4 ? 'bg-green' : 'bg-white/75',
            shown ? 'scale-y-100' : 'scale-y-0',
          )}
        />
      ))}
      <span className="absolute inset-x-0 top-[22%] border-t border-dashed border-green/80" />
    </div>
  );
}

function Panel({ kind, panel, shown, delay }: { kind: OfferVisual; panel: Offer['panels'][number]; shown: boolean; delay: number }) {
  return (
    <div
      style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }}
      className={cn(
        'flex h-[228px] w-[190px] flex-col rounded-[14px] p-4 transition-[opacity,transform] duration-700',
        glass,
        EASE,
        shown ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
      )}
    >
      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-white/70">{panel.tag}</span>
      <div className="mt-3 flex flex-1 flex-col justify-center">
        <Drawing kind={kind} items={panel.items} shown={shown} />
      </div>
      <p className="mt-3 text-[13px] font-medium leading-snug text-white">{panel.caption}</p>
    </div>
  );
}

function OfferCard({
  offer,
  index,
  state,
  wide,
  onToggle,
  labels,
  book,
}: {
  offer: Offer;
  index: number;
  state: CardState;
  wide: boolean | null;
  onToggle: () => void;
  labels: { open: string; close: string };
  book: string;
}) {
  const reduce = useReducedMotion();
  const detailId = useId();
  const open = state === 'open';
  const folded = state === 'folded';
  /* a folded card on desktop is a narrow column: its name stands in for the long promise */
  const column = wide === true && folded;
  const src = offerImages[index % offerImages.length];
  const visuals = offerVisuals[index % offerVisuals.length];

  /* the room each card takes, sprung: its share of the row, or its height in the stack (until the
     layout is known after hydration, the CSS sizes apply) */
  const animate =
    wide === null
      ? {}
      : wide
        ? { flexGrow: open ? 3 : 1, height: 'auto' }
        : { flexGrow: 0, height: open ? 'auto' : folded ? STACK_FOLDED : STACK_REST };

  return (
    <motion.article
      initial={false}
      animate={animate}
      transition={reduce ? { duration: 0 } : SPRING}
      onClick={onToggle}
      className="group relative h-[320px] min-h-0 min-w-0 cursor-pointer overflow-hidden rounded-card bg-ink dk:h-auto dk:flex-1"
    >
      <Image
        src={src}
        {...blurProps(src)}
        alt=""
        fill
        sizes="(min-width: 992px) 75vw, 100vw"
        className="object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
      />
      {/* legibility: a veil at the top for the name, a deeper one from the bottom for the text */}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/60 to-transparent" />
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/5 transition-opacity duration-700',
          open ? 'opacity-100' : 'opacity-80',
        )}
      />
      <span
        aria-hidden
        className={cn('pointer-events-none absolute inset-0 bg-black transition-opacity duration-700', folded ? 'opacity-35' : 'opacity-0')}
      />

      {/* stacked, an open card stands taller than a resting one (its height grows to this, sprung) */}
      <div className={cn('relative flex h-full flex-col justify-between gap-10 p-5 tb:p-6 dk:p-7', open && 'min-h-[440px] dk:min-h-0')}>
        {/* the icon and the offer's name, and the toggle */}
        <div className="flex items-center justify-between gap-3">
          <span className="flex min-w-0 items-center gap-3">
            <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-full text-white', glass)}>
              <OfferIcon index={index} />
            </span>
            <span
              className={cn(
                'line-clamp-2 text-[14px] font-medium leading-tight text-white transition-opacity duration-300 tb:text-[15px]',
                column && 'opacity-0',
              )}
            >
              {offer.name}
            </span>
          </span>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailId}
            aria-label={`${open ? labels.close : labels.open}, ${offer.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            className={cn(
              'grid h-10 w-10 shrink-0 place-items-center rounded-full text-white transition-colors duration-300 group-hover:bg-white group-hover:text-jet focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green',
              glass,
            )}
          >
            <svg
              width="14"
              height="10"
              viewBox="0 0 16 12"
              fill="none"
              aria-hidden
              className={cn('transition-transform duration-500', EASE, open && 'rotate-180')}
            >
              <path d="M1 6h14M10 1l5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="relative">
          {/* desktop, folded into a column: the name, set large */}
          <p
            aria-hidden
            className={cn(
              'pointer-events-none absolute bottom-0 left-0 w-full font-display text-[clamp(22px,1.9vw,30px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white transition-opacity duration-500',
              column ? 'opacity-100 delay-200' : 'opacity-0',
            )}
          >
            {offer.name}
          </p>

          <div className={cn('transition-opacity duration-500', column || folded ? 'opacity-0' : 'opacity-100')}>
            <h3 className={cn('font-display text-[clamp(26px,2.4vw,40px)] font-semibold leading-[1.05] tracking-[-0.04em] text-white', TEXT_WIDTH)}>
              {offer.title}
            </h3>
            {/* what the offer does and the way in, unfolded under the promise */}
            <div
              id={detailId}
              className={cn(
                'grid transition-[opacity,visibility] duration-500 dk:transition-[grid-template-rows,opacity,visibility] dk:duration-700',
                EASE,
                open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
                <div className={cn('pt-4', TEXT_WIDTH)} onClick={(e) => e.stopPropagation()}>
                  <p className="text-[15px] leading-[1.6] text-white/80 tb:text-[16px]">{offer.body}</p>
                  <ArrowButton href={book} className="mt-6">
                    {offer.cta}
                  </ArrowButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* wide screens: two little drawings of what the open offer delivers */}
      <div aria-hidden className="pointer-events-none absolute bottom-7 right-7 hidden gap-3 min-[1200px]:flex">
        {offer.panels.map((panel, i) => (
          <Panel key={panel.tag} kind={visuals[i % visuals.length]} panel={panel} shown={open && wide === true} delay={260 + i * 120} />
        ))}
      </div>
    </motion.article>
  );
}

/**
 * The two packaged offers as photo cards that trade their room, after the
 * "feature flipper" pattern. At rest they share the row half and half,
 * showing each offer's name and promise. Choosing one (anywhere on the
 * card, or its arrow) springs it open to three quarters of the row: what it
 * does and its button unfold under the promise and, on wide screens, two
 * small glass panels sketch what it delivers; the other card folds into a
 * narrow column bearing its name. Choosing the open one again brings both
 * back to rest. Below 992px the cards stack and the same happens in height:
 * the open card grows to fit its text, the other folds to its top bar.
 */
export default function Offers({ lang }: { lang: Locale }) {
  const t = getContent(lang);
  const { title, highlight, hint, open, close } = t.home.offers;
  const book = `${href(lang, '/contact')}#reserver`;
  const [active, setActive] = useState<number | null>(null);
  const [wide, setWide] = useState<boolean | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 992px)');
    const update = () => setWide(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const stateOf = (i: number): CardState => (active === null ? 'rest' : active === i ? 'open' : 'folded');

  return (
    <section className="section section-gap">
      <div className="container">
        <div className="flex flex-col gap-5 dk:flex-row dk:items-end dk:justify-between">
          <BandReveal className="w-fit">
            <h2 className="max-w-[24ch]">
              <Highlight text={title} highlight={highlight} />
            </h2>
          </BandReveal>
          <Reveal y={16} delay={0.2} className="shrink-0">
            <p className="text-[15px] text-grey-light">{hint}</p>
          </Reveal>
        </div>

        <Reveal y={40} className="mt-10 flex flex-col gap-3 dk:mt-14 dk:h-[clamp(500px,68vh,620px)] dk:flex-row">
          {t.offers.map((offer, i) => (
            <OfferCard
              key={offer.name}
              offer={offer}
              index={i}
              state={stateOf(i)}
              wide={wide}
              onToggle={() => setActive((a) => (a === i ? null : i))}
              labels={{ open, close }}
              book={book}
            />
          ))}
        </Reveal>
      </div>
    </section>
  );
}
