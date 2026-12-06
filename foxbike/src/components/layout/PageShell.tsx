"use client";

import { usePathname } from "next/navigation";
import clsx from "clsx";
import { isHeroPath, HEADER_COMPACT_HEIGHT } from "@/lib/hero-pages";
import type { ReactNode } from "react";

// The header is `fixed`, so it never reserves layout space (that's what lets
// it float transparently over the hero gradient on hero pages). Every other
// page needs compensating top padding so its content doesn't start hidden
// underneath the fixed header.
export function PageShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const heroPage = isHeroPath(pathname);

  return (
    <main
      className={clsx("flex-1", !heroPage && "pt-[var(--header-h)]")}
      style={!heroPage ? ({ "--header-h": `${HEADER_COMPACT_HEIGHT}px` } as React.CSSProperties) : undefined}
    >
      {children}
    </main>
  );
}
