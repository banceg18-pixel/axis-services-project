import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Halo Studio – Modern Creative Portfolio Template",
  description:
    "Halo Studio is a creative design agency specializing in brand identity, ui/ux design, and digital experiences.",
  icons: {
    icon: [
      {
        url: "/images/favicon-light.svg",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/images/favicon-dark.svg",
        media: "(prefers-color-scheme: dark)",
      },
    ],
    apple: "/images/apple-touch-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- Google Sans Flex isn't in next/font/google's bundled metadata yet; loaded here in the single root layout so it applies globally, not per-page. */}
        <link
          href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:opsz,wght@6..144,100..1000&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
