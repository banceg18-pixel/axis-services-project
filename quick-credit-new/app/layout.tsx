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
    siteName: "QuickConfort",
    title: "QuickConfort — Courtier en prêt immobilier",
    description:
      "Votre prêt immobilier négocié au meilleur taux. Étude gratuite, accompagnement de A à Z.",
  },
  twitter: { card: "summary_large_image" },
  title: {
    default: "QuickConfort — Courtier en prêt immobilier",
    template: "%s — QuickConfort",
  },
  description:
    "QuickConfort négocie votre prêt immobilier au meilleur taux auprès de ses banques partenaires. Étude gratuite, accompagnement de A à Z jusqu'à la signature.",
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
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Geist:wght@400;500;600&family=Inter:wght@400;500&display=swap"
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
