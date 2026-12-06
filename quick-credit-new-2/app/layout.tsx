import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "@/lib/siteUrl";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "QuickConso",
    title: "QuickConso — Le crédit conso simple et rapide",
    description:
      "Un prêt personnel simple, rapide et 100 % en ligne. Simulez votre crédit en 2 minutes.",
  },
  twitter: { card: "summary_large_image" },
  title: {
    default: "QuickConso — Le crédit conso simple et rapide",
    template: "%s — QuickConso",
  },
  description:
    "QuickConso finance tous vos projets avec un prêt personnel simple, rapide et 100 % en ligne. Simulez votre crédit en 2 minutes et recevez une réponse rapide.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
