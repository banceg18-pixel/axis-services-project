import type { Metadata } from "next";
import { Geist, Geist_Mono, Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pacrau.com"),
  title: {
    default: "Pacrau — Encaissez en crypto, gardez le contrôle de vos fonds",
    template: "%s · Pacrau",
  },
  description:
    "Pacrau est l'infrastructure de paiement crypto non-custodiale pour les commerçants. Acceptez l'USDT, suivez chaque transaction on-chain en temps réel, et recevez vos fonds directement dans votre wallet.",
  keywords: [
    "paiement crypto",
    "USDT",
    "passerelle de paiement",
    "non-custodial",
    "commerçants",
    "stablecoin",
    "checkout crypto",
  ],
  openGraph: {
    type: "website",
    locale: "fr_FR",
    title: "Pacrau — Encaissez en crypto, gardez le contrôle de vos fonds",
    description:
      "L'infrastructure de paiement crypto non-custodiale pour les commerçants. Acceptez l'USDT et recevez vos fonds directement dans votre wallet.",
    siteName: "Pacrau",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <TooltipProvider delay={200}>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </TooltipProvider>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
