import type { Metadata } from 'next';
import { Bricolage_Grotesque } from 'next/font/google';
import localFont from 'next/font/local';
import { locales, type Locale } from '@/i18n/config';
import { getContent } from '@/content';
import '../globals.css';

/* Geist + Geist Mono — the reference site's typefaces, self-hosted. */
const geist = localFont({
  src: '../../../public/fonts/Geist.woff2',
  variable: '--font-geist',
  weight: '100 900',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
});

const geistMono = localFont({
  src: '../../../public/fonts/GeistMono.woff2',
  variable: '--font-geist-mono',
  weight: '100 900',
  display: 'swap',
  fallback: ['ui-monospace', 'monospace'],
});

/* display face for big statements: a free (OFL), round, tightly set grotesque
   in the spirit of Coolvetica — self-hosted by next/font at build time */
const display = Bricolage_Grotesque({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-display',
  display: 'swap',
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/* only /fr and /en exist: anything else (e.g. a browser's automatic
   /favicon.ico request) is a plain 404, never a page rendered with no language */
export const dynamicParams = false;

export function generateMetadata({ params }: { params: { lang: Locale } }): Metadata {
  const t = getContent(params.lang);
  return {
    metadataBase: new URL('https://www.axis-services.com'),
    title: { default: t.metadata.home.title, template: `%s | ${t.site.name}` },
    description: t.site.description,
    openGraph: {
      type: 'website',
      title: t.metadata.home.title,
      description: t.site.description,
    },
    icons: { icon: [{ url: '/favicon.ico', sizes: 'any' }], apple: '/apple-touch-icon.png' },
  };
}

export default function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  return (
    <html lang={params.lang} className={`${geist.variable} ${geistMono.variable} ${display.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
