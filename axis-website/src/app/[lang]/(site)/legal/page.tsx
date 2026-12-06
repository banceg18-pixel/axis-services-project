import type { Metadata } from 'next';
import LegalDocument from '@/components/sections/LegalDocument';
import { getLegal, MISSING } from '@/content/legal';
import { locales, type Locale } from '@/i18n/config';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: Locale } }): Metadata {
  const { notice } = getLegal(params.lang);
  return { title: notice.title, description: notice.description };
}

export default function LegalNoticePage({ params }: { params: { lang: Locale } }) {
  return <LegalDocument doc={getLegal(params.lang).notice} missing={MISSING[params.lang]} />;
}
