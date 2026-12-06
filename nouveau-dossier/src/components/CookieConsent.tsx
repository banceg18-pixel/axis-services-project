"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STORAGE_KEY = "mj_cookie_consent";
/** The footer's "Paramétrage des cookies" link fires this to reopen the banner. */
export const OPEN_COOKIE_PREFS_EVENT = "mj:open-cookie-prefs";

type Consent = "accepted" | "declined";

function readConsent(): Consent | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "accepted" || value === "declined" ? value : null;
  } catch {
    return null; // private browsing / storage blocked: treat as "not yet answered"
  }
}

/**
 * A real consent banner, not a placeholder: the choice is stored and read
 * back, and the footer's "Paramétrage des cookies" link (previously a dead
 * `href="#"`) genuinely reopens it. Today the site sets only the cart session
 * cookie, which is strictly necessary and not covered by this choice — the
 * banner is the hook for the day a non-essential cookie (analytics, etc.) is
 * added, so it isn't wired for nothing.
 */
export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(readConsent() === null);
    const reopen = () => setVisible(true);
    window.addEventListener(OPEN_COOKIE_PREFS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_PREFS_EVENT, reopen);
  }, []);

  const choose = (consent: Consent) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, consent);
    } catch {
      /* storage unavailable: the banner will simply reappear next visit */
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="cookie-consent" role="dialog" aria-modal="false" aria-label="Paramétrage des cookies">
      <div className="cookie-consent__box">
        <div className="cookie-consent__text">
          <strong className="cookie-consent__title">Ce site Web utilise des cookies</strong>
          <p>
            Notre site utilise un cookie strictement nécessaire à son fonctionnement, pour conserver le contenu de
            votre panier pendant votre visite. Aucun cookie de mesure d&rsquo;audience ou publicitaire
            n&rsquo;est déposé aujourd&rsquo;hui.{" "}
            <Link href="/politique-de-confidentialite/">En savoir plus</Link>
          </p>
        </div>
        <div className="cookie-consent__actions">
          <button type="button" className="shop-button shop-button--ghost" onClick={() => choose("declined")}>
            Continuer sans accepter
          </button>
          <button type="button" className="shop-button" onClick={() => choose("accepted")}>
            J&rsquo;ai compris
          </button>
        </div>
      </div>
    </div>
  );
}
