import { Suspense } from "react";
import type { Metadata } from "next";
import { BRAND_NAME } from "@/content/brand";
// Order matters: the source site's own stylesheet first, then the local
// additions layered on top of it.
import "@/styles/theme.css";
import "@/styles/fancybox.css";
import "./globals.css";
import "@/styles/shop.css";
import "@/styles/service.css";
// Loaded last: contrast fixes for the blue → gold rebrand.
import "@/styles/rebrand.css";
import Header from "@/components/Header/Header";
import HeaderOffset from "@/components/HeaderOffset";
import Footer from "@/components/Footer/Footer";
import PaymentLogos from "@/components/PaymentLogos";
import CookieConsent from "@/components/CookieConsent";
import NavigationProgress from "@/components/NavigationProgress";
import { SITE_URL } from "@/content/site";

// The favicon comes from src/app/{icon.png,apple-icon.png,favicon.ico} — Next's
// App Router serves those automatically and injects the right <link> tags, so
// nothing is declared here (see scripts/generate-favicon.mjs to change it).
export const metadata: Metadata = {
  title: BRAND_NAME,
  description:
    "Achat et vente d'or, d'argent et de métaux précieux — Maison Joubert.",
  metadataBase: new URL(SITE_URL),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
        <Header />
        <HeaderOffset />
        <main>{children}</main>
        <PaymentLogos />
        <Footer />
        <CookieConsent />
        {/* Reads the URL's query: kept out of the static render by Suspense. */}
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
      </body>
    </html>
  );
}
