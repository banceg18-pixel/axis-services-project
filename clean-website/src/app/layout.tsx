import type { Metadata } from "next";
import "./globals.css";
import { bricolage, decalotype, geistMono, raveo } from "@/lib/fonts";
import { AuthProvider } from "@/context/auth";
import { GroupeProvider } from "@/context/groupe";
import { DemandesProvider } from "@/context/demandes";
import Banner from "@/components/Banner";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollReveal from "@/components/ScrollReveal";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "@/lib/siteUrl";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Sparkles — Nettoyage à domicile par des équipes vérifiées en France",
    template: "%s · Sparkles",
  },
  description:
    "Sparkles met en relation les particuliers avec des équipes de nettoyage vérifiées et assurées. Décrivez votre logement, obtenez un devis, payez en ligne : une équipe s'occupe du reste. Partout en France.",
  keywords: ["ménage à domicile", "nettoyage France", "femme de ménage", "entreprise de nettoyage", "devis ménage"],
  openGraph: {
    title: "Sparkles — Nettoyage à domicile en France",
    description: "Des équipes de nettoyage vérifiées, un devis en ligne, un paiement sécurisé.",
    type: "website",
    locale: "fr_FR",
    siteName: "Sparkles",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${bricolage.variable} ${decalotype.variable} ${geistMono.variable} ${raveo.variable}`}
    >
      <body>
        <AuthProvider>
          <GroupeProvider>
            <DemandesProvider>
              <ScrollReveal />
              <Banner />
              <Header />
              <main>{children}</main>
              <Footer />
            </DemandesProvider>
          </GroupeProvider>
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
