"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { NAV, CONSULT_HREF } from "@/data/site";
import { MobileMenu } from "./MobileMenu";

export function Header() {
  const pathname = usePathname();
  const transparent = pathname === "/";
  const tone: "white" | "navy" = transparent ? "white" : "navy";

  const wrapCls = transparent
    ? "absolute inset-x-0 top-0 z-50"
    : "relative z-50 bg-white border-b border-ice-2";

  const linkCls = transparent
    ? "text-white/90 hover:text-white"
    : "text-navy/80 hover:text-navy";

  return (
    <header className={wrapCls}>
      <div className="container-x flex h-[88px] items-center justify-between">
        <Logo tone={tone} />

        <nav className="hidden xl:flex items-center gap-9" aria-label="Primary">
          {NAV.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[15px] font-medium transition-colors ${linkCls} ${
                  active ? (transparent ? "text-white" : "text-navy") : ""
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden xl:block">
          <Button href={CONSULT_HREF} variant={transparent ? "light" : "primary"} arrow>
            Simuler mon prêt
          </Button>
        </div>

        <MobileMenu tone={tone} />
      </div>
    </header>
  );
}
