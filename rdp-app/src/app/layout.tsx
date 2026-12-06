import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { site } from "@/data/site";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { ClientMessages } from "@/i18n/ClientMessages";
import "./globals.css";

const satoshi = localFont({
  src: "../../public/fonts/satoshi-500.woff2",
  weight: "500",
  variable: "--font-satoshi-local",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("site");
  return {
    metadataBase: new URL(site.url),
    title: t("title"),
    description: t("description"),
    alternates: { canonical: "/" },
    openGraph: { type: "website", url: "/", title: t("title"), description: t("description") },
    twitter: { card: "summary", title: t("title"), description: t("description") },
    robots: { index: true, follow: true, "max-image-preview": "large" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  themeColor: "#fafafa",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Rendering per request: the CSP nonce (src/proxy.ts) must reach Next.js scripts.
  await headers();
  const locale = await getLocale();
  return (
    <html lang={locale} className={satoshi.variable}>
      <head>
        <link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/geist-mono-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <ClientMessages>
          <MotionProvider>{children}</MotionProvider>
        </ClientMessages>
      </body>
    </html>
  );
}
