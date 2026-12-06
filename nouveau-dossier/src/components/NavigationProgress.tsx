"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { pageKept } from "@/lib/nav-progress";

type State = "idle" | "loading" | "done";

/**
 * A thin gold bar at the top of the window that starts the moment an internal
 * link is clicked and completes when the new page is shown. The click answers
 * at once whatever the server's speed (and in development, where pages are not
 * prefetched, the wait was otherwise invisible).
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [state, setState] = useState<State>("idle");
  const current = useRef<State>("idle");
  const timers = useRef<number[]>([]);

  function show(next: State) {
    current.current = next;
    setState(next);
  }

  function clearTimers() {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
  }

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      // A menu or language link handled in place (see lib/nav-progress.ts).
      if (pageKept(event)) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if ((anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Same page (or only its #anchor), files and API responses: no page change.
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) || url.pathname.startsWith("/api/")) return;

      clearTimers();
      show("loading");
      // Never left running if the page change does not happen.
      timers.current.push(window.setTimeout(() => show("idle"), 15000));
    }
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      clearTimers();
    };
  }, []);

  // The new page is on screen: fill the bar, then fade it out.
  useEffect(() => {
    if (current.current !== "loading") return;
    clearTimers();
    show("done");
    timers.current.push(window.setTimeout(() => show("idle"), 450));
  }, [pathname, searchParams]);

  return (
    <div className="nav-progress" data-state={state} aria-hidden="true">
      <span />
    </div>
  );
}
