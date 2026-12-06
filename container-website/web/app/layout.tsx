import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Providers from "./providers";
import { getHomeContent } from "@/lib/wordpress";
import { SITE_URL } from "@/lib/siteUrl";

// "Container" design-system type families.
const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-sans",
  display: "swap",
});
const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Simon Transit",
    title: "Simon Transit – Conteneurs maritimes et de stockage",
    description:
      "Vente et location de conteneurs maritimes et de stockage, livrés et posés partout en France. Devis ferme sous 24 h.",
  },
  twitter: { card: "summary_large_image" },
  title: "Simon Transit – Conteneurs maritimes et de stockage",
  description:
    "Simon Transit : vente et location de conteneurs maritimes et de stockage — standards, frigorifiques, spécifiques et aménagés — livrés et posés partout en France. Devis ferme sous 24 h.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const content = await getHomeContent();
  return (
    <html
      lang="fr"
      className={`${barlow.variable} ${barlowCondensed.variable} ${plexMono.variable}`}
    >
      <body>
        <Providers>
          <Header siteName={content.siteName} nav={content.nav} phone={content.contact.phone} />
          <main>{children}</main>
          <Footer
            siteName={content.siteName}
            tagline={content.footer.tagline}
            columns={content.footer.columns}
            contact={content.contact}
            legal={content.footer.legal}
          />
        </Providers>
      </body>
    </html>
  );
}
