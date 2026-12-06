"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { Globe, Search, User, Heart, ShoppingBag, Menu } from "lucide-react";
import { navigation } from "@/data/navigation";
import { useStore } from "@/lib/store-context";
import { isHeroPath } from "@/lib/hero-pages";
import { MegaMenu } from "./MegaMenu";

export function Header() {
  const pathname = usePathname();
  const isHeroPage = isHeroPath(pathname);
  const [scrollY, setScrollY] = useState(0);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const { openSearch, cartCount, wishlist, openCart, setMenuOpen } = useStore();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveCategory(null);
  }, [pathname]);

  useEffect(() => {
    // Re-sync on every navigation: client-side route changes don't remount
    // this component, so stale scrollY from the previous page would
    // otherwise leak into a freshly-navigated-to hero page.
    if (!isHeroPage) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setScrollY(0);
      return;
    }
    setScrollY(window.scrollY);
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHeroPage, pathname]);

  const scrolled = !isHeroPage || scrollY > 90;
  const transparent = isHeroPage && !scrolled;

  return (
    <header
      className={clsx(
        "fixed top-0 z-40 w-full transition-colors duration-300",
        transparent ? "bg-transparent" : "bg-white shadow-sm"
      )}
      onMouseLeave={() => setActiveCategory(null)}
    >
      {/* Utility bar */}
      <div
        className={clsx(
          "overflow-hidden transition-all duration-300",
          transparent ? "max-h-10 opacity-100" : "max-h-0 opacity-0"
        )}
      >
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-2.5 text-xs text-white sm:px-8">
          <nav className="hidden items-center gap-5 sm:flex">
            <Link href="/contact" className="hover:underline">Contact us</Link>
            <Link href="/stores" className="hover:underline">Local Stores</Link>
            <Link href="/faq" className="hover:underline">FAQ</Link>
            <Link href="/shipping" className="hover:underline">Shipping information</Link>
            <Link href="/withdrawal" className="hover:underline">Withdrawal</Link>
          </nav>
          <div className="flex items-center gap-4 sm:hidden" />
          <div className="flex items-center gap-4">
            <Globe className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Main row */}
      <div className="mx-auto flex h-[72px] max-w-[1600px] items-center gap-4 px-4 sm:px-8">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          className={clsx("lg:hidden", transparent ? "text-white" : "text-navy-900")}
        >
          <Menu className="h-6 w-6" />
        </button>

        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <Image src="/images/icons/logo.svg" alt="Foxbike" width={36} height={38} priority />
          <span
            className={clsx(
              "hidden text-xl font-black italic tracking-tight sm:block",
              transparent ? "text-white" : "text-navy-900"
            )}
          >
            FOXBIKE
          </span>
        </Link>

        <nav className="hidden flex-1 items-center gap-1 lg:flex">
          {navigation.map((item) => (
            <div
              key={item.slug}
              onMouseEnter={() => item.subcategories.length && setActiveCategory(item.slug)}
              className="relative"
            >
              <Link
                href={`/${item.slug}`}
                className={clsx(
                  "relative block rounded-full px-3 py-2 text-sm font-semibold transition-colors",
                  item.highlight
                    ? "text-brand-red"
                    : transparent
                      ? "text-white hover:text-lime-400"
                      : "text-navy-900 hover:text-teal-700",
                  item.highlight && !transparent && "bg-white",
                  activeCategory === item.slug && !transparent && "text-teal-700"
                )}
              >
                {item.label}
                {activeCategory === item.slug && (
                  <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-current" />
                )}
              </Link>
            </div>
          ))}
        </nav>

        <div
          className={clsx(
            "ml-auto flex items-center gap-4",
            transparent ? "text-white" : "text-navy-900"
          )}
        >
          <button type="button" aria-label="Open search panel" onClick={openSearch}>
            <Search className="h-5 w-5" />
          </button>
          <Link href="/account" aria-label="Open my account">
            <User className="h-5 w-5" />
          </Link>
          <Link href="/wishlist" aria-label="Open wishlist" className="relative">
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-brand-red text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>
          <button type="button" aria-label="Open microcart" onClick={openCart} className="relative">
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-brand-red text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeCategory && (
        <MegaMenu
          category={navigation.find((n) => n.slug === activeCategory)!}
          onClose={() => setActiveCategory(null)}
        />
      )}
    </header>
  );
}
