import { getSessionCookie } from "better-auth/cookies";
import { headers } from "next/headers";
import type { ReactNode } from "react";
import { CTA } from "@/components/sections/CTA";
import { Footer } from "./Footer";
import { Header } from "./Header";

type SiteShellProps = {
  children: ReactNode;
  /** The 404 page only hatches the first 1001px below the header. */
  compactBackground?: boolean;
  /** Focused pages (configurateur, commande) hide the closing CTA banner. */
  hideCta?: boolean;
};

/**
 * Layout shared by every page: hatched side background, fixed header,
 * closing CTA banner and footer (the Framer "Nav & Footer" template).
 */
export async function SiteShell({ children, compactBackground, hideCta }: SiteShellProps) {
  // Signed in or not, from the session cookie alone (no database read, no
  // auth client in the browser): the header links to the space or to login.
  const signedIn = Boolean(getSessionCookie(await headers(), { cookiePrefix: "rdpflex" }));
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center overflow-clip bg-canvas">
      <div aria-hidden className="pointer-events-none absolute top-0 right-0 bottom-[-60px] left-0 z-0 overflow-clip">
        <div
          className={
            compactBackground ? "bg-lines absolute top-[60px] right-0 left-0 h-[1001px] opacity-10" : "bg-lines absolute inset-0 opacity-10"
          }
        />
      </div>
      <Header signedIn={signedIn} />
      <main className="relative flex w-full flex-col items-center">{children}</main>
      {!hideCta && <CTA />}
      <Footer />
    </div>
  );
}
