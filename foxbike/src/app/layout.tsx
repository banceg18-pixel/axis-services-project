import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store-context";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { SearchPanel } from "@/components/layout/SearchPanel";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { PageShell } from "@/components/layout/PageShell";

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "We've got your Bike | Foxbike",
  description:
    "Huge bike & e-bike selection! Top brands: CUBE, KTM, Cannondale, Trek. Highest quality, best prices. Buy your bike locally or online.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${nunitoSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white text-navy-900">
        <StoreProvider>
          <Header />
          <PageShell>{children}</PageShell>
          <Footer />
          <CartDrawer />
          <SearchPanel />
          <MobileMenu />
        </StoreProvider>
      </body>
    </html>
  );
}
