"use client";

import { useState } from "react";
import Link from "next/link";
import { footerColumns, footerTopLinks, footerSubLinks, socialLinks } from "@/content/navigation";
import { BRAND_NAME } from "@/content/brand";
import BrandLogo from "@/components/BrandLogo";
import { OPEN_COOKIE_PREFS_EVENT } from "@/components/CookieConsent";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  // Title of the footer group unfolded on phones (the theme's accordion, which
  // only folds below 640px: `.active` opens a group). One group open at a time.
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  return (
    <footer className="gwk-blauw footer">
      <div className="footer__top">
        <div className="container">
          <div className="row">
            <div className="col-12 footer__top-links">
              {footerTopLinks.map((link) => (
                <Link key={link.label} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="footer__body">
        <div className="container">
          <div className="row">
            <div className="col-lg-3 footer__info">
              <BrandLogo variant="white" loading="lazy" />
              <p>
                {BRAND_NAME} est spécialisée dans le négoce, l&rsquo;achat et la vente de métaux précieux, de pièces d&rsquo;or et d&rsquo;argent. Nos opérations garantissent une stricte traçabilité financière et une sécurité optimale.
              </p>
              {socialLinks.length > 0 && (
                <div className="social-links d-none d-lg-block">
                  <p>Suivez-nous</p>
                  <div className="link-wrap">
                    {socialLinks.map((s) => (
                      <a
                        key={s.label}
                        className={s.iconClass}
                        href={s.href}
                        aria-label={`Suivez-nous sur ${s.label}`}
                        title={`Suivez-nous sur ${s.label}`}
                        {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      />
                    ))}
                  </div>
                </div>
              )}
              <p style={{ fontSize: 12, lineHeight: "20px", marginTop: 20 }}>
                {BRAND_NAME} ne fournit aucun conseil financier. Le cours des métaux précieux
                varie en permanence.
              </p>
            </div>

            <div className="col-lg-9 footer__navigation">
              {footerColumns.map((col) => {
                const open = openGroup === col.title;
                return (
                  <ul
                    className={`footer__navigation-group${open ? " active" : ""}`}
                    key={col.title}
                    // The whole group is the hit area, like the theme's own
                    // handler (its chevron is drawn by this <ul>'s ::after);
                    // a tap on one of its links just follows the link.
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest("a")) return;
                      setOpenGroup(open ? null : col.title);
                    }}
                  >
                    <li>
                      <button
                        type="button"
                        className="footer__navigation-toggle"
                        aria-expanded={open}
                      >
                        {col.title}
                      </button>
                      <ul className="footer__navigation-group-content">
                        {col.links.map((link) => (
                          <li key={link.label}>
                            <Link href={link.href}>{link.label}</Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  </ul>
                );
              })}
              <ul className="footer__navigation-group footer__navigation-group--newsletter">
                <NewsletterForm />
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="footer__sub">
        <div className="container">
          <div className="row">
            <div className="col-12 flex">
              {socialLinks.length > 0 && (
                <div className="social-links d-lg-none">
                  <p>Suivez-nous</p>
                  <div className="link-wrap">
                    {socialLinks.map((s) => (
                      <a
                        key={s.label}
                        className={s.iconClass}
                        href={s.href}
                        aria-label={`Suivez-nous sur ${s.label}`}
                        title={`Suivez-nous sur ${s.label}`}
                        {...(s.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div className="col-12 flex">
              <div className="footer__sub-content">
                <span>© {new Date().getFullYear()} {BRAND_NAME}</span>
              </div>
              <div className="footer__sub-menu">
                <ul>
                  {footerSubLinks.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href}>{link.label}</Link>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      className="open-cookie-popup"
                      onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_PREFS_EVENT))}
                    >
                      Paramétrage des cookies
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
