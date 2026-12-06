import type { ReactNode } from "react";
import { Logo } from "@/components/layout/Logo";
import { ClientMessages } from "@/i18n/ClientMessages";

/** Coquille des écrans d'authentification : fond hachuré, logo, carte centrée. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-clip bg-canvas px-5 py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-clip">
        <div className="bg-lines absolute inset-0 opacity-10" />
      </div>
      <div className="relative z-[1] flex w-full max-w-[420px] flex-col items-center gap-10">
        <Logo href="/" />
        <ClientMessages scopes={["auth"]}>{children}</ClientMessages>
      </div>
    </div>
  );
}
