import ArrowButton from '@/components/ui/ArrowButton';
import CurtainReveal from '@/components/ui/CurtainReveal';
import { getContent } from '@/content';
import type { Locale } from '@/i18n/config';
import { href } from '@/lib/href';

/**
 * The call to action that closes every page: one sentence, its key phrase
 * in green, and the button to book a call. Full width and borderless, so
 * the page's black melts into it: a green glow slowly rises towards the
 * bottom of the page, under a green horizon line and the globe's
 * square-dot texture. 85% of the screen tall on every device; it opens
 * from the centre outwards as it scrolls into view.
 */
export default function CtaSection({ lang }: { lang: Locale }) {
  const { lines, highlight, button } = getContent(lang).cta;

  return (
    <section>
      <CurtainReveal className="flex h-[calc(var(--screen-h)*0.85)] min-h-[400px] w-full items-center justify-center">
        <span aria-hidden className="cta-glow pointer-events-none absolute inset-0" />
        <span aria-hidden className="cta-dots pointer-events-none absolute inset-0" />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-[15%] bottom-[16%] h-px bg-gradient-to-r from-transparent via-green/60 to-transparent"
        />

        <div className="curtain-content relative flex flex-col items-center px-6 py-16 text-center">
          <p className="font-display text-[clamp(19px,7vw_-_3px,44px)] font-semibold tb:text-[clamp(30px,4.2vw,64px)] leading-[1.08] tracking-[-0.04em] text-white">
            {lines.map((line, i) => {
              const at = line.indexOf(highlight);
              return (
                <span key={i} className="block tb:whitespace-nowrap">
                  {at === -1 ? (
                    line
                  ) : (
                    <>
                      {line.slice(0, at)}
                      <span className="text-green">{highlight}</span>
                      {line.slice(at + highlight.length)}
                    </>
                  )}
                </span>
              );
            })}
          </p>
          <ArrowButton href={`${href(lang, '/contact')}#reserver`} className="mt-10">
            {button}
          </ArrowButton>
        </div>
      </CurtainReveal>
    </section>
  );
}
