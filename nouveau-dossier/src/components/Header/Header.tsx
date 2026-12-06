"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  uspItems,
  topMenu,
  languagePicker,
  mainMenu,
} from "@/content/navigation";
import { BRAND_PHONE } from "@/content/brand";
import BrandLogo from "@/components/BrandLogo";
import CartLink from "@/components/shop/CartLink";
import { keepPage } from "@/lib/nav-progress";

const MOBILE_QUERY = "(max-width: 1023.98px)";
function isMobileViewport() {
  return typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches;
}

function NavLink({
  href,
  external,
  className,
  onClick,
  children,
}: {
  href: string;
  external?: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  children: React.ReactNode;
}) {
  if (external || href.startsWith("http")) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  // Index of the top-level item whose panel is open in the mobile drawer.
  const [openTop, setOpenTop] = useState<number | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState(
    languagePicker.find((l) => l.active)?.code ?? languagePicker[0]?.code ?? "fr"
  );

  // Highlight the top-level menu item whose section the visitor is currently in
  // (adds the theme's own `grey-bg-menu-item` pill, desktop only).
  const pathname = usePathname();
  const normPath = (h: string) => h.replace(/\/+$/, "") || "/";
  const isSectionActive = (href: string) =>
    href !== "/" && normPath(pathname ?? "/").startsWith(normPath(href));
  // After a click on a menu link the dropdown must fold away at once, even
  // though the pointer is still over it (the :hover rule would keep it open).
  const [collapsed, setCollapsed] = useState(false);

  const closeMobile = () => {
    setMobileOpen(false);
    setOpenTop(null);
    setCollapsed(true);
  };

  const phoneDisplay = BRAND_PHONE?.display ?? "";
  const phoneHref = BRAND_PHONE?.href ?? "#";

  const title = openTop !== null ? mainMenu[openTop]?.label ?? "" : "";

  return (
    <header className="header">
      <div className="top-bar gwk-blauw">
        <div className="container">
          <div className="row">
            <div className="col-lg-12 flex">
              <ul className="usp-list">
                {uspItems.map((item) => (
                  <li key={item.label} className="gico-check-filled">
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>

              {/* No real Trustpilot profile yet (see BACKEND.md): a plain
                  "Avis clients" link, never an invented star rating or review
                  count. Swap for the real Trustpilot widget once the
                  business has a profile to embed. */}
              <Link href="/contact/" className="trust-badge" aria-label="Avis clients">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.5l2.9 6.1 6.6.7-4.9 4.5 1.3 6.6L12 17l-5.9 3.4 1.3-6.6-4.9-4.5 6.6-.7z" />
                </svg>
                Avis clients
              </Link>

              <ul className="top-menu">
                {topMenu.map((item) => (
                  <li key={item.label} className="top-menu__item--text d-md-block">
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
                {languagePicker.length > 0 && (
                  <li
                    className="top-menu__select-language"
                    tabIndex={0}
                    aria-label="Changer de langue"
                    onClick={() => setLangOpen((v) => !v)}
                  >
                    <span>
                      <i className="gico-globe" />
                      <i className="gico-chevron-down" />
                    </span>
                    <ul className={`top-menu__language-picker${langOpen ? " active" : ""}`}>
                      <div role="navigation" aria-label="Sélecteur de langue" className="wpml-ls-statics-shortcode_actions wpml-ls wpml-ls-legacy-list-horizontal">
                        <ul>
                          {languagePicker.map((lang) => (
                            <li
                              key={lang.code}
                              className={`wpml-ls-item${lang.code === currentLang ? " is-active" : ""}`}
                            >
                              <a
                                href={lang.href}
                                hrefLang={lang.hreflang}
                                className="wpml-ls-link"
                                aria-current={lang.code === currentLang ? "true" : undefined}
                                onClick={(e) => {
                                  e.preventDefault();
                                  keepPage(e.nativeEvent);
                                  setCurrentLang(lang.code);
                                  setLangOpen(false);
                                  if (typeof document !== "undefined") {
                                    document.documentElement.lang = lang.code;
                                  }
                                }}
                              >
                                <span className="wpml-ls-native">{lang.label}</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </ul>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="main-bar">
        <div className="container">
          <div className="row">
            <div className="col-lg-12 flex">
              <span
                className="main-bar__mobile-menu-trigger ripple-effect"
                onClick={() => {
                  // Open at the top level and clear any stale fold state so a
                  // submenu always opens cleanly on the next tap.
                  setMobileOpen(true);
                  setCollapsed(false);
                  setOpenTop(null);
                }}
                role="button"
                aria-label="Ouvrir le menu"
              >
                <div className="menu-line" />
                <div className="menu-line" />
                <div className="menu-line" />
              </span>
              <Link className="main-bar__logo" href="/">
                <BrandLogo />
              </Link>
              <div className="main-bar__right flex">
                <a
                  href={phoneHref}
                  className="main-bar__menu-icon main-bar__menu-icon--tel ripple-effect flex d-md-flex"
                  title={`Téléphone : ${phoneDisplay}`}
                >
                  <span>Plus d&apos;information</span>
                  <span>
                    <i className="gico-phone" /> {phoneDisplay}
                  </span>
                </a>
                <a
                  href={phoneHref}
                  className="main-bar__menu-icon ripple-effect d-md-none flex"
                  title={`Téléphone : ${phoneDisplay}`}
                >
                  <i className="gico-phone" />
                  <span>Téléphone</span>
                </a>
                <Link href="/planifiez-votre-rendez-vous/" className="main-bar__menu-icon flex ripple-effect">
                  <i className="gico-calendar" />
                  <span>Prendre un rendez-vous</span>
                </Link>
                <CartLink />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`overlay-mobile${mobileOpen ? " active" : ""}`} onClick={closeMobile} />

      <div className={`bottom-bar${mobileOpen ? " active" : ""}`}>
        <div className="container">
          <div className="row">
            <div className="col-lg-12 flex">
              {/* `.active` is the theme's "a panel is open" state: it shows the
                  back arrow. The USP list makes room for the panel title. */}
              <div className={`header-mobile-menu${openTop !== null ? " active" : ""}`}>
                {openTop === null && (
                  <ul className="usp-list">
                    {uspItems.map((item) => (
                      <li key={item.label} className="gico-check-filled">
                        <Link href={item.href} onClick={closeMobile}>
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  className="menu-mobile-button-arrow gico-chevron-left ripple-effect"
                  onClick={() => setOpenTop(null)}
                  aria-label="Retour"
                />
                <div className="menu-mobile-title">{title}</div>
                <button
                  type="button"
                  className="menu-mobile-button-close gico-cross ripple-effect"
                  onClick={closeMobile}
                  aria-label="Fermer"
                />
              </div>

              <ul
                className={`main-menu${collapsed ? " is-collapsed" : ""}`}
                onMouseLeave={() => setCollapsed(false)}
                onTouchStart={() => setCollapsed(false)}
              >
                {mainMenu.map((item, i) => (
                  <li
                    key={item.label}
                    className={item.columns.length ? "menu-item menu-item-has-children" : "menu-item"}
                    // In the mobile drawer the theme sets `pointer-events: none` on
                    // the top-level link of an item with a submenu, so the tap lands
                    // on this <li>: it opens the panel here. Taps inside the open
                    // panel belong to its own links.
                    onClick={(e) => {
                      if (!item.columns.length || !isMobileViewport()) return;
                      if ((e.target as HTMLElement).closest(".menu-item__list")) return;
                      e.preventDefault();
                      keepPage(e.nativeEvent);
                      setOpenTop(i);
                    }}
                  >
                    <Link
                      href={item.href}
                      className={`${item.columns.length ? `gico-chevron-down ${item.iconClass}` : item.iconClass}${isSectionActive(item.href) ? " grey-bg-menu-item" : ""}`}
                      onClick={(e) => {
                        if (item.columns.length && isMobileViewport()) {
                          // Opens the panel (the <li> handler), never navigates.
                          e.preventDefault();
                          keepPage(e.nativeEvent);
                        } else {
                          closeMobile();
                        }
                      }}
                    >
                      {item.label}
                    </Link>
                    {item.columns.length > 0 && (
                    <ul className={`menu-item__list${openTop === i ? " active" : ""}`}>
                      <div className="menu-item__container">
                        {item.columns.map((col) => (
                          <li key={col.label}>
                            {col.children?.length ? (
                              <NavLink
                                href={col.href}
                                external={col.external}
                                className={col.label.startsWith("Tout savoir") ? "parent-link gico-chevron-down" : "gico-chevron-down"}
                                onClick={closeMobile}
                              >
                                {col.label}
                              </NavLink>
                            ) : (
                              <NavLink href={col.href} external={col.external} onClick={closeMobile}>
                                {col.label}
                              </NavLink>
                            )}
                            {col.children?.length ? (
                              <ul className="menu-item__list--sub">
                                {col.children.map((child, k) => (
                                  <li key={`${child.label}-${child.href}-${k}`}>
                                    <NavLink href={child.href} external={child.external} onClick={closeMobile}>
                                      {child.label}
                                    </NavLink>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <ul className="menu-item__list--sub" />
                            )}
                          </li>
                        ))}
                      </div>
                    </ul>
                    )}
                  </li>
                ))}
              </ul>

            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
