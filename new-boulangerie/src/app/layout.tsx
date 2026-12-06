import type { Metadata } from "next";
import "@/styles/globals.css";
import { site } from "@/data/site.config";
import { CartProvider } from "@/cart/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  icons: { icon: "/favicon.png" },
  openGraph: { title: site.title, description: site.description, images: ["/og-image.png"] },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: ["/og-image.png"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body data-clone>
        <CartProvider>
          <SmoothScroll />
          <Header />
          {children}
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
