"use client";

import { useEffect, useState } from "react";

/**
 * Renders the current year. Initialised to a static value so prerendering never
 * reads `new Date()`, then updated on the client after mount.
 */
export function CurrentYear({ fallback = 2026 }: { fallback?: number }) {
  const [year, setYear] = useState(fallback);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <>{year}</>;
}
