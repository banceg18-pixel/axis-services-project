import type { Metadata, Viewport } from 'next';
import '@/styles/globals.css';
import { siteConfig, SITE_URL } from '@/config/site';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { CookieBanner } from '@/components/layout/CookieBanner';

const allowIndexing = process.env.ALLOW_INDEXING === 'true';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Comptoir de L'or | Spécialiste de l'or, de l'argent, des pièces et des devises",
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  // Hors production : noindex/nofollow obligatoire (MISSION §2, §33).
  robots: allowIndexing
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true },
  icons: {
    icon: [
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
    other: [{ rel: 'mask-icon', url: '/icons/safari-pinned-tab.svg', color: '#001f78' }],
  },
  openGraph: {
    type: 'website',
    locale: 'fr_BE',
    siteName: siteConfig.name,
    url: SITE_URL,
    title: "Comptoir de L'or | Spécialiste de l'or, de l'argent, des pièces et des devises",
    description: siteConfig.description,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#001F78',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <link
          rel="preload"
          href="/fonts/Interstate-Black.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/Interstate-Light.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Aller au contenu principal
        </a>
        <Header />
        {children}
        <Footer />
        <CookieBanner />
      </body>
    </html>
  );
}
