"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavItem } from "@/lib/types";
import { Container, Button, cn } from "@/components/ui";
import { useCart } from "@/lib/cart";

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={path} />
    </svg>
  );
}
const ICONS = {
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2 4.2 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L7.6 9.8a16 16 0 0 0 6 6l1.4-1.1a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z",
  cart: "M6 6h15l-1.5 9h-12zM6 6 5 3H2m4 3 1 12m0 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm10 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z",
  menu: "M4 6h16M4 12h16M4 18h16",
  close: "M6 6l12 12M18 6 6 18",
};

function Logo({ siteName, light }: { siteName: string; light: boolean }) {
  // White-text logo over the hero, dark-text variant on the solid header.
  return (
    <Link href="/" aria-label={siteName} className="block shrink-0">
      <Image
        src={light ? "/images/logo-simontransit.png" : "/images/logo-simontransit-dark.png"}
        alt={siteName}
        width={864}
        height={128}
        priority
        className="h-6 w-auto md:h-[26px]"
      />
    </Link>
  );
}

export default function Header({
  siteName,
  nav,
  phone,
}: {
  siteName: string;
  nav: NavItem[];
  phone?: string;
}) {
  const pathname = usePathname();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Transparent overlay over the homepage hero; solid everywhere else,
  // once scrolled, or while the mobile drawer is open.
  const solid = scrolled || open || pathname !== "/";

  return (
    <header
      className={cn(
        "sticky top-0 z-sticky border-b transition-[background-color,border-color,box-shadow] duration-200",
        solid
          ? cn("border-line bg-surface-raised text-ink", scrolled && "shadow-md")
          : "border-transparent bg-transparent text-white"
      )}
    >
      <Container className="flex h-[72px] items-center justify-between gap-6 md:h-20">
        <div className="flex items-center gap-8">
          <Logo siteName={siteName} light={!solid} />
          <nav className="hidden items-center gap-7 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-1 text-[16px] font-semibold transition-colors",
                  "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-200 hover:after:scale-x-100",
                  solid ? "text-ink hover:text-link" : "text-white/90 hover:text-white"
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {phone && (
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className={cn(
                "hidden items-center gap-2 text-[15px] font-medium transition-colors xl:inline-flex",
                solid ? "text-ink hover:text-link" : "text-white/90 hover:text-white"
              )}
            >
              <Icon path={ICONS.phone} className="h-4 w-4" />
              {phone}
            </a>
          )}
          <Button
            href="/contact"
            size="md"
            variant="primary"
            className="hidden md:inline-flex"
          >
            Demander un devis
          </Button>
          <Link
            href="/panier"
            aria-label="Panier"
            className={cn(
              "relative grid h-11 w-11 place-items-center rounded-sm transition-colors",
              solid ? "text-ink hover:bg-surface-sunken" : "text-white hover:bg-white/10"
            )}
          >
            <Icon path={ICONS.cart} className="h-6 w-6" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] font-semibold text-on-primary">
                {count}
              </span>
            )}
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
            className={cn(
              "grid h-11 w-11 place-items-center rounded-sm transition-colors lg:hidden",
              solid ? "text-ink hover:bg-surface-sunken" : "text-white hover:bg-white/10"
            )}
          >
            <Icon path={open ? ICONS.close : ICONS.menu} className="h-6 w-6" />
          </button>
        </div>
      </Container>

      {/* Mobile drawer */}
      <div
        className={cn(
          "absolute inset-x-0 top-full z-dropdown border-b border-line bg-surface-raised text-ink shadow-lg transition-all duration-300 lg:hidden",
          open ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        )}
      >
        <Container className="flex flex-col py-2">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="t-label border-b border-line py-3 text-ink"
            >
              {item.label}
            </Link>
          ))}
          {phone && (
            <a
              href={`tel:${phone.replace(/\s/g, "")}`}
              className="t-data flex items-center gap-2 py-3 text-ink-muted"
            >
              <Icon path={ICONS.phone} className="h-4 w-4" />
              {phone}
            </a>
          )}
          <Button href="/contact" block className="mt-3">
            Demander un devis
          </Button>
        </Container>
      </div>
    </header>
  );
}
