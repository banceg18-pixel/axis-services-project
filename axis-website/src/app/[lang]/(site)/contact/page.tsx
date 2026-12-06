import type { Metadata } from 'next';
import BookingWidget from '@/components/forms/BookingWidget';
import ContactForm from '@/components/forms/ContactForm';
import PageIntro from '@/components/sections/PageIntro';
import Reveal from '@/components/ui/Reveal';
import { getContent } from '@/content';
import { locales, type Locale } from '@/i18n/config';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: Locale } }): Metadata {
  const t = getContent(params.lang);
  return { title: t.metadata.contact.title, description: t.metadata.contact.description };
}

const card = 'flex min-w-0 flex-col rounded-card border border-white/[0.08] bg-[#111] p-6 tb:p-8 dk:p-10';
const cardTitle = 'font-display text-[clamp(24px,2.2vw,34px)] font-semibold leading-[1.1] tracking-[-0.03em] text-white';

/**
 * /contact — the opener, then side by side (stacked below 992px) and as tall
 * as each other the two ways in: booking a call straight into the company
 * calendar (#reserver, the wider card) and writing a message (#message).
 * Each form fills its card, its button across the width at the bottom.
 */
export default function ContactPage({ params }: { params: { lang: Locale } }) {
  const { lang } = params;
  const t = getContent(lang);
  const c = t.contact;

  return (
    <>
      <PageIntro title={c.hero.title} highlight={c.hero.highlight} body={c.hero.body} />

      {/* above the footer, so an open dropdown near the bottom of a card shows over it */}
      <section className="section relative z-10 mt-[clamp(40px,7vh,88px)]">
        {/* equal rows: stacked below 992px, the two cards are as tall as each other too */}
        <div className="container grid grid-cols-1 auto-rows-fr gap-5 dk:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <Reveal id="reserver" y={32} className={`${card} scroll-mt-[calc(var(--nav-h)+16px)] dk:scroll-mt-6`}>
            <h2 className={cardTitle}>{c.booking.title}</h2>
            <p className="mb-8 mt-3 max-w-[560px] text-[15px] leading-[1.6] text-grey-light tb:text-[16px]">{c.booking.body}</p>
            <BookingWidget lang={lang} />
          </Reveal>

          <Reveal id="message" y={32} delay={0.12} className={`${card} scroll-mt-[calc(var(--nav-h)+16px)] dk:scroll-mt-6`}>
            <h2 className={cardTitle}>{c.formTitle}</h2>
            <p className="mb-8 mt-3 text-[15px] leading-[1.6] text-grey-light tb:text-[16px]">{c.formBody}</p>
            <ContactForm lang={lang} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
