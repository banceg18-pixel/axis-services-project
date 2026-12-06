import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { site } from "@/content/kingsman";
import "lenis/dist/lenis.css";
import "@/styles/globals.css";

// One typeface for the whole site: Nunito (variable font, 400–900), rounded,
// very legible at small sizes and solid in heavy display weights.
const nunito = Nunito({
  subsets: ["latin", "latin-ext"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.meta.siteUrl),
  title: { default: site.meta.title, template: `%s · ${site.brand.name}` },
  description: site.meta.description,
  applicationName: site.brand.name,
  formatDetection: { telephone: false },
  // Google Search Console ownership (HTML tag method): paste the code in the
  // host's environment variables, then redeploy
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {}),
  // preview deployments with provisional content stay out of search engines
  ...(process.env.NEXT_PUBLIC_NOINDEX === "1" ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#0b0a09",
  width: "device-width",
  initialScale: 1,
};

/**
 * Runs before first paint: enables load-time reveal styles only when motion is
 * allowed and JS is running. If hydration ever fails, `motion-fallback` makes
 * everything visible again after 4 s.
 */
const motionBoot = `(function(d){try{if(sessionStorage.getItem('kingsman-intro-seen')==='1')d.classList.add('intro-seen')}catch(e){}try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion-ok');setTimeout(function(){d.classList.add('motion-fallback')},4000)}}catch(e){}})(document.documentElement)`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={nunito.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBoot }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
