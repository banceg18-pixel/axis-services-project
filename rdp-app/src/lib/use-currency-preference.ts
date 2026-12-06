"use client";

import { useEffect, useState } from "react";
import { CURRENCY_COOKIE, isCurrency, type Currency } from "@/domain/money";

function readCookie(): Currency | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CURRENCY_COOKIE}=([^;]*)`));
  const value = match ? decodeURIComponent(match[1]) : null;
  return isCurrency(value) ? value : null;
}

/** Currency chosen by the visitor, remembered for a year (the funnel reads the same cookie). */
export function useCurrencyPreference(fallback: Currency): [Currency, (c: Currency) => void] {
  const [currency, setCurrency] = useState<Currency>(fallback);
  useEffect(() => {
    const saved = readCookie();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the cookie is only readable after hydration
    if (saved) setCurrency(saved);
  }, []);
  const update = (c: Currency) => {
    setCurrency(c);
    document.cookie = `${CURRENCY_COOKIE}=${c}; path=/; max-age=31536000; samesite=lax`;
  };
  return [currency, update];
}
