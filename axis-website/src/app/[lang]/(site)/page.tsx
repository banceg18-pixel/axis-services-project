import type { Metadata } from 'next';
import Expertise from '@/components/sections/Expertise';
import FaqTabs from '@/components/sections/FaqTabs';
import Hero from '@/components/sections/Hero';
import IndustriesCarousel from '@/components/sections/IndustriesCarousel';
import RecentWork from '@/components/sections/RecentWork';
import KeyFigures from '@/components/sections/KeyFigures';
import HowItWorks from '@/components/sections/HowItWorks';
import Offers from '@/components/sections/Offers';
import Testimonials from '@/components/sections/Testimonials';
import SnapSteps from '@/components/ui/SnapSteps';
import { getContent } from '@/content';
import { locales, type Locale } from '@/i18n/config';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: Locale } }): Metadata {
  const t = getContent(params.lang);
  return { title: t.metadata.home.title, description: t.metadata.home.description };
}

export default function HomePage({ params }: { params: { lang: Locale } }) {
  return (
    <>
      <Hero lang={params.lang} />
      <Expertise lang={params.lang} />
      <IndustriesCarousel lang={params.lang} />
      {/* past the last snap stop: the page scrolls freely from here */}
      <Offers lang={params.lang} />
      <KeyFigures lang={params.lang} />
      <HowItWorks lang={params.lang} />
      <RecentWork lang={params.lang} />
      <Testimonials lang={params.lang} />
      <FaqTabs lang={params.lang} />
      {/* desktop: one scroll per stop — hero, each expertise row, industries */}
      <SnapSteps />
    </>
  );
}
