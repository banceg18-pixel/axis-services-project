import localFont from "next/font/local";
import { Bricolage_Grotesque, Geist_Mono } from "next/font/google";

// Body / UI — Bricolage Grotesque (matches reference `Bricolagegrotesque`)
export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700"],
  variable: "--font-bricolage",
  display: "swap",
});

// Small mono labels — Geist Mono
export const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-geist-mono",
  display: "swap",
});

// Display / headings / buttons — Decalotype (self-hosted, from reference CDN)
export const decalotype = localFont({
  variable: "--font-decalotype",
  display: "swap",
  src: [
    { path: "../../public/assets/fonts/Decalotype-Regular.otf", weight: "400", style: "normal" },
    { path: "../../public/assets/fonts/Decalotype-Medium.otf", weight: "500", style: "normal" },
    { path: "../../public/assets/fonts/Decalotype-SemiBold.otf", weight: "600", style: "normal" },
    { path: "../../public/assets/fonts/Decalotype-Bold.otf", weight: "700", style: "normal" },
    { path: "../../public/assets/fonts/Decalotype-ExtraBold.otf", weight: "800", style: "normal" },
    { path: "../../public/assets/fonts/Decalotype-Black.otf", weight: "900", style: "normal" },
  ],
});

// Decorative accent — Raveo Display
export const raveo = localFont({
  variable: "--font-raveo",
  display: "swap",
  src: [
    { path: "../../public/assets/fonts/RaveoDisplay-Regular.otf", weight: "400", style: "normal" },
    { path: "../../public/assets/fonts/RaveoDisplay-Medium.woff2", weight: "500", style: "normal" },
  ],
});
