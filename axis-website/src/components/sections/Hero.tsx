import Image from 'next/image';
import ArrowButton from '@/components/ui/ArrowButton';
import { getContent } from '@/content';
import type { Locale } from '@/i18n/config';
import { href } from '@/lib/href';
import { blurProps } from '@/lib/blur';

const delay = (s: number) => ({ '--band-delay': `${s}s` }) as React.CSSProperties;

/**
 * Home hero — the whole first screen (the logo floats over it), split into
 * two equal halves, stacked below 992px: bottom-left, a one-sentence
 * statement on exactly three lines with its key phrase in green, followed by
 * the call-to-action; on the right, a photo running to the screen's edges.
 * On load a white-and-green band uncovers each half, both travelling towards
 * the centre of the screen: left to right over the copy, right to left over
 * the photo.
 */
export default function Hero({ lang }: { lang: Locale }) {
  const { lines, highlight, cta, imageAlt } = getContent(lang).home.hero;

  return (
    <section data-hero data-snap="top" className="hero-fit grid w-full grid-rows-[auto_minmax(0,1fr)] dk:grid-cols-2 dk:grid-rows-1">
      <div className="flex items-end px-[var(--gutter)] pb-8 pt-[var(--nav-h)] [container-type:inline-size] dk:pb-10">
        <div className="band-reveal band-reveal--ltr w-full" style={delay(0.35)}>
          <div className="band-reveal-content">
            <h1 className="hero-title font-display font-semibold">
              {lines.map((line) => {
                const at = line.indexOf(highlight);
                return (
                  <span key={line} className="block whitespace-nowrap">
                    {at === -1 ? (
                      line
                    ) : (
                      <>
                        {line.slice(0, at)}
                        <em className="not-italic text-green">{highlight}</em>
                        {line.slice(at + highlight.length)}
                      </>
                    )}
                  </span>
                );
              })}
            </h1>

            <ArrowButton href={`${href(lang, '/contact')}#reserver`} className="mt-6 dk:mt-8">
              {cta}
            </ArrowButton>
          </div>
          <span aria-hidden className="band-reveal-track">
            <span className="band-reveal-band" />
          </span>
        </div>
      </div>

      <div className="band-reveal min-h-0 overflow-hidden" style={delay(0.15)}>
        <div className="band-reveal-content absolute inset-0">
          <Image
            src="/images/axis/hero-bureau-crepuscule.jpg"
            {...blurProps('/images/axis/hero-bureau-crepuscule.jpg')}
            alt={imageAlt}
            fill
            priority
            sizes="(max-width: 991px) 100vw, 50vw"
            className="hero-image-zoom object-cover"
          />
        </div>
        <span aria-hidden className="band-reveal-track">
          <span className="band-reveal-band" />
        </span>
      </div>

    </section>
  );
}
