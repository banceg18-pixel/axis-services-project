import "@/styles/tokens.css";
import "@/styles/framer.css";
import "./globals.css";
import SmoothScroll from "@/code-components/smooth-scroll/SmoothScroll";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>
        <div id="main">{children}</div>
        <SmoothScroll />
      </body>
    </html>
  );
}
