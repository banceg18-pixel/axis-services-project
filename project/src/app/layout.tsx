import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pacrau.example.com"),
  title: {
    default: "Pacrau — Encaissez les paiements en crypto pour votre boutique",
    template: "%s — Pacrau",
  },
  description:
    "Pacrau est la plateforme de paiement en cryptomonnaies pour les commerçants. Acceptez l'USDT sur votre site, suivez chaque paiement on-chain et recevez les fonds directement dans votre portefeuille.",
  openGraph: {
    title: "Pacrau — Encaissez les paiements en crypto pour votre boutique",
    description:
      "La passerelle de paiement crypto non-custodial pour les commerçants : page de paiement, suivi on-chain et tableau de bord. Vos fonds restent dans votre portefeuille.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${inter.variable} ${geistMono.variable} h-full`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,1..1000&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-background antialiased">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
