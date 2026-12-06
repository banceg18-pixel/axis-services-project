"use client";

import { useEffect, useState } from "react";
import type { SiteContent } from "@/content/types";
import styles from "./AgeNotice.module.css";

const KEY = "kingsman-age-notice";

/** Non-blocking adults-only notice (K18), remembered per browser when possible. */
export function AgeNotice({ content }: { content: NonNullable<SiteContent["ageNotice"]> }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let seen = false;
    try {
      seen = window.localStorage.getItem(KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;
    const t = window.setTimeout(() => setShow(true), 2600);
    return () => window.clearTimeout(t);
  }, []);

  if (!show) return null;

  const dismiss = () => {
    setShow(false);
    try {
      window.localStorage.setItem(KEY, "1");
    } catch {
      /* storage unavailable: the notice will show again next visit */
    }
  };

  return (
    <div className={styles.notice} role="region" aria-label="18+">
      <span className={styles.badge} aria-hidden="true">
        18+
      </span>
      <p>{content.text}</p>
      <button type="button" onClick={dismiss} className={styles.button}>
        {content.accept}
      </button>
    </div>
  );
}
