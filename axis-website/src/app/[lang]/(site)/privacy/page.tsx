import type { Metadata } from 'next';
import LegalDocument from '@/components/sections/LegalDocument';
import { getLegal, MISSING } from '@/content/legal';
import { locales, type Locale } from '@/i18n/config';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: Locale } }): Metadata {
  const { privacy } = getLegal(params.lang);
  return { title: privacy.title, description: privacy.description };
}

export default function PrivacyPage({ params }: { params: { lang: Locale } }) {
  return <LegalDocument doc={getLegal(params.lang).privacy} missing={MISSING[params.lang]} />;
}
