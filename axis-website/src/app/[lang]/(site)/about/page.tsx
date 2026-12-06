import type { Metadata } from 'next';
import AboutPanels from '@/components/sections/AboutPanels';
import FoundingStatement from '@/components/sections/FoundingStatement';
import PageIntro from '@/components/sections/PageIntro';
import Process from '@/components/sections/Process';
import Timeline from '@/components/sections/Timeline';
import { getContent } from '@/content';
import { locales, type Locale } from '@/i18n/config';
import { href } from '@/lib/href';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: Locale } }): Metadata {
  const t = getContent(params.lang);
  return { title: t.metadata.about.title, description: t.metadata.about.description };
}

/** /about — who we are, why, how we got here, and how we work. */
export default function AboutPage({ params }: { params: { lang: Locale } }) {
  const t = getContent(params.lang);
  const { lang } = params;
  const { hero, panels } = t.about;

  return (
    <>
      <PageIntro
        title={hero.title}
        highlight={hero.highlight}
        body={hero.body}
        cta={{ label: hero.cta, href: href(lang, '/services') }}
        image={{ src: '/images/axis/about-developpeur.jpg', alt: panels.photoAlt }}
      />
      <AboutPanels lang={lang} />
      <FoundingStatement lang={lang} />
      <Timeline lang={lang} />
      <Process lang={lang} title={t.about.process.title} intro={t.about.process.intro} />
    </>
  );
}
