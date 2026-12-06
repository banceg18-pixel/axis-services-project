import type { Metadata } from 'next';
import KeyFigures from '@/components/sections/KeyFigures';
import PageIntro from '@/components/sections/PageIntro';
import ProjectList from '@/components/sections/ProjectList';
import Testimonials from '@/components/sections/Testimonials';
import { getContent } from '@/content';
import { locales, type Locale } from '@/i18n/config';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: Locale } }): Metadata {
  const t = getContent(params.lang);
  return { title: t.metadata.work.title, description: t.metadata.work.description };
}

/** /work — the opener, every case study as a wide row, the key figures and testimonials. */
export default function WorkPage({ params }: { params: { lang: Locale } }) {
  const t = getContent(params.lang);
  const { lang } = params;
  const { hero } = t.work;

  return (
    <>
      <PageIntro title={hero.title} highlight={hero.highlight} body={hero.body} />
      <ProjectList lang={lang} />
      <KeyFigures lang={lang} />
      <Testimonials lang={lang} />
    </>
  );
}
