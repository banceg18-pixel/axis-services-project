// Port of "Smooth Scroll by Viyako" (template code component, reference/framer-code/extracted/smooth-scroll.pretty.mjs).
// Logic kept 1:1; only the Framer runtime glue (property controls, canvas detection) was removed.
const MOBILE_UA = /Android.+Mobile|iPhone|iPod|BlackBerry|webOS|Windows Phone/i;
const SNAP = 0.35; // px: below this distance the target is reached
const MAX_DT = 1 / 30;
const GLOBAL = "__viyakoSmoothScroll";
const WHEEL_CHAIN_MS = 150;
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** intensity 0–100 → exponential damping rate. */
export function rate(intensity: number) {
  const t = clamp(intensity, 0, 100) / 100;
  return (t <= 0.5 ? 0.22 + t * 2 * -0.12 : 0.1 + -0.07 * ((t - 0.5) * 2)) * 60;
}
export const isMobile = () => matchMedia("(max-width: 767px)").matches || MOBILE_UA.test(navigator.userAgent);

function canScroll(el: HTMLElement, dy: number) {
  return dy > 0 ? el.scrollTop < el.scrollHeight - el.clientHeight - 1 : el.scrollTop > 1;
}
function nativeScroller(path: EventTarget[], dy: number): HTMLElement | null {
  const html = document.documentElement, body = document.body;
  for (const a of path) {
    if (!(a instanceof HTMLElement)) continue;
    if (a === html || a === body) return null;
    if (a.hasAttribute("data-native-scroll")) return a;
    if (a.scrollHeight - a.clientHeight < 1) continue;
    const cs = getComputedStyle(a);
    if (cs.overflowY !== "auto" && cs.overflowY !== "scroll" && cs.overflowY !== "overlay") continue;
    if (canScroll(a, dy)) return a;
    if (cs.overscrollBehaviorY === "contain" || cs.overscrollBehaviorY === "none") return a;
  }
  return null;
}
/** Bottom edge of a fixed/sticky header-like element covering the top of the viewport. */
function headerBottom(el: HTMLElement, vw: number, vh: number, limit: number) {
  const cs = getComputedStyle(el);
  if ((cs.position !== "fixed" && cs.position !== "sticky") || cs.visibility === "hidden" || cs.opacity === "0") return 0;
  const r = el.getBoundingClientRect();
  if (r.height <= 0 || r.height >= vh * 0.4) return 0;
  const centered = r.left <= vw / 2 && r.right >= vw / 2 && r.width >= 120;
  if (r.width < vw * 0.4 && !centered) return 0;
  let top = r.top;
  if (cs.position === "sticky") {
    const t = parseFloat(cs.top);
    let p = el.parentElement;
    while (p && getComputedStyle(p).display === "contents") p = p.parentElement;
    if (Number.isNaN(t) || !p) return 0;
    const pr = p.getBoundingClientRect();
    if (pr.top + scrollY > vh || pr.height - r.height < vh) return 0;
    top = t;
  }
  return top > limit || top + r.height <= 0 ? 0 : top + r.height;
}
function measureHeader() {
  const vw = innerWidth, vh = innerHeight, limit = vh * 0.1;
  const ys = [vh * 0.12, vh * 0.2, vh * 0.3];
  for (let y = 1; y <= limit + 12; y += 12) ys.push(y);
  const xs = [vw * 0.25, vw * 0.5, vw * 0.75];
  const seen = new Set<Element>();
  let best = 0;
  for (const y of ys) for (const x of xs) for (const hit of document.elementsFromPoint(x, y))
    for (let r: Element | null = hit; r && r !== document.body && !seen.has(r); r = r.parentElement) {
      seen.add(r);
      const b = headerBottom(r as HTMLElement, vw, vh, limit);
      if (b > best) best = b;
    }
  return Math.round(best);
}

function createEngine(intensity: number) {
  const html = document.documentElement, st = html.style;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const origPadding = st.scrollPaddingTop;
  const managePadding = !origPadding && !(parseFloat(getComputedStyle(html).scrollPaddingTop) > 0);
  const opts: ScrollToOptions = { top: 0, behavior: "instant" };
  const set = (y: number) => { opts.top = y; scrollTo(opts); };
  let k = rate(intensity), cur = scrollY, target = cur, raf = 0, last = 0, locked = false;
  let chain: HTMLElement | null = null, chainAt = -Infinity, maxCache = -1, ending = false, resizeT = 0, idle = 0;
  const frames = new Set<number>();
  const nextFrame = (fn: () => void) => { const id = requestAnimationFrame(() => { frames.delete(id); fn(); }); frames.add(id); };
  const max = () => (maxCache >= 0 ? maxCache : (maxCache = Math.max(0, html.scrollHeight - innerHeight)));
  const fireEnd = () => { if (ending) nextFrame(() => { if (ending && !raf) { ending = false; document.dispatchEvent(new Event("scrollend", { bubbles: true })); } }); };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; fireEnd(); };
  const sync = () => { stop(); cur = target = scrollY; };
  const jump = (y: number) => { stop(); cur = target = y; set(y); };
  const step = (dt: number) => { cur += (target - cur) * (1 - Math.exp(-k * dt)); if (Math.abs(target - cur) < SNAP) cur = target; set(cur); return cur !== target; };
  const loop = (t: number) => {
    if (locked || reduce.matches) { sync(); return; }
    const dt = last ? clamp((t - last) / 1e3, 0, MAX_DT) : 1 / 60;
    last = t;
    if (step(dt)) raf = requestAnimationFrame(loop); else { raf = 0; stop(); }
  };
  const glideTo = (y: number) => {
    if (reduce.matches) jump(y);
    else { cur = scrollY; target = y; last = 0; if (cur !== target && !raf) raf = requestAnimationFrame(loop); }
  };
  const anchorTop = (el: HTMLElement | null) => {
    const m = Math.max(0, html.scrollHeight - innerHeight);
    if (!el) return 0;
    const sm = parseFloat(getComputedStyle(el).scrollMarginTop) || 0, sp = parseFloat(getComputedStyle(html).scrollPaddingTop) || 0;
    return clamp(el.getBoundingClientRect().top + scrollY - sm - sp, 0, m);
  };
  const updatePadding = () => { if (!managePadding) return; const h = measureHeader(); st.scrollPaddingTop = h ? h + "px" : origPadding; };
  const resolveHash = (hash: string) => {
    let id: string;
    try { id = decodeURIComponent(hash.replace(/^#/, "")); } catch { return { ok: false, el: null }; }
    const el = id ? document.getElementById(id) : null;
    return { ok: !!el || id === "" || id === "top", el };
  };
  const fixHashLanding = () => {
    if (locked || !location.hash) return;
    const { el } = resolveHash(location.hash);
    if (!el) return;
    updatePadding();
    if ((parseFloat(getComputedStyle(html).scrollPaddingTop) || 0) < 1) return;
    const sm = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    if (Math.abs(el.getBoundingClientRect().top - sm) > 2) jump(anchorTop(el));
  };
  const onWheel = (e: WheelEvent) => {
    if (locked || reduce.matches || e.ctrlKey || !e.cancelable) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    const dy = e.deltaY * unit;
    if (!dy) return;
    const path = e.composedPath();
    const chained = e.timeStamp - chainAt < WHEEL_CHAIN_MS && (!chain || path.includes(chain));
    const scroller = chained ? chain : nativeScroller(path, dy);
    chain = scroller; chainAt = e.timeStamp;
    if (scroller) { if (!canScroll(scroller, dy)) e.preventDefault(); return; }
    e.preventDefault();
    if (!chained || target + dy > max()) maxCache = -1;
    const next = clamp(target + dy, 0, max());
    if (next !== target) {
      target = next;
      if (!raf) { cur = scrollY; raf = requestAnimationFrame(loop); last = performance.now(); if (!step(1 / 60)) stop(); }
    }
  };
  const onScroll = () => { const y = scrollY; if (!(raf && Math.abs(y - cur) <= 1)) { stop(); cur = target = y; } };
  const onScrollEnd = (e: Event) => { if (e.target === document) { if (raf && e.isTrusted) { e.stopImmediatePropagation(); ending = true; } else ending = false; } };
  const onClickCapture = (e: MouseEvent) => { for (const n of e.composedPath()) if (n instanceof HTMLAnchorElement && n.hash) { updatePadding(); return; } };
  const onClick = (e: MouseEvent) => {
    let a: Element | null = null;
    for (const n of e.composedPath()) if (n instanceof HTMLElement && n.matches("a[href], button")) { a = n; break; }
    if (!a) return;
    sync();
    if (!(a instanceof HTMLAnchorElement) || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
      || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
    const u = new URL(a.href, location.href);
    if (!u.hash || u.origin !== location.origin || u.pathname !== location.pathname || u.search !== location.search) return;
    const { ok, el } = resolveHash(u.hash);
    if (!ok) return;
    e.preventDefault();
    if (location.hash === u.hash) history.replaceState(history.state, "", u.hash); else history.pushState(history.state, "", u.hash);
    glideTo(anchorTop(el));
  };
  const onHash = () => nextFrame(fixHashLanding);
  const onResize = () => { maxCache = -1; clearTimeout(resizeT); resizeT = window.setTimeout(updatePadding, 100); };
  const onVisibility = () => { if (document.hidden && raf) jump(target); };
  const isLocked = () => {
    const a = getComputedStyle(html).overflowY, b = getComputedStyle(document.body).overflowY;
    return a === "hidden" || a === "clip" || b === "hidden" || b === "clip";
  };
  const onMutate = () => { const l = isLocked(); if (l && !locked) sync(); if (!l && locked) cur = target = scrollY; locked = l; };
  const mo = new MutationObserver(onMutate);
  mo.observe(html, { attributes: true, attributeFilter: ["style", "class"] });
  mo.observe(document.body, { attributes: true, attributeFilter: ["style", "class"] });
  const passive = { passive: true };
  addEventListener("wheel", onWheel, { passive: false });
  addEventListener("scroll", onScroll, passive);
  addEventListener("scrollend", onScrollEnd, true);
  addEventListener("touchstart", sync, passive);
  addEventListener("click", onClickCapture, true);
  addEventListener("click", onClick);
  addEventListener("hashchange", onHash);
  addEventListener("popstate", onHash);
  addEventListener("resize", onResize, passive);
  addEventListener("load", onResize);
  document.addEventListener("visibilitychange", onVisibility);
  reduce.addEventListener("change", sync);
  onMutate();
  nextFrame(() => nextFrame(fixHashLanding));
  if (typeof requestIdleCallback === "function") idle = requestIdleCallback(updatePadding, { timeout: 600 });
  else resizeT = window.setTimeout(updatePadding, 1);
  return {
    tune(i: number) { k = rate(i); },
    dispose() {
      sync();
      frames.forEach((f) => cancelAnimationFrame(f)); frames.clear();
      clearTimeout(resizeT);
      if (idle) cancelIdleCallback?.(idle);
      mo.disconnect();
      st.scrollPaddingTop = origPadding;
      removeEventListener("wheel", onWheel);
      removeEventListener("scroll", onScroll);
      removeEventListener("scrollend", onScrollEnd, true);
      removeEventListener("touchstart", sync);
      removeEventListener("click", onClickCapture, true);
      removeEventListener("click", onClick);
      removeEventListener("hashchange", onHash);
      removeEventListener("popstate", onHash);
      removeEventListener("resize", onResize);
      removeEventListener("load", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", sync);
    },
  };
}

type Holder = { engine: ReturnType<typeof createEngine> | null; holders: number };
const holder = (): Holder => ((window as unknown as Record<string, Holder>)[GLOBAL] ??= { engine: null, holders: 0 });
export function acquire(intensity: number) {
  const h = holder();
  h.holders++;
  if (h.engine) h.engine.tune(intensity); else h.engine = createEngine(intensity);
}
export function release() {
  const h = holder();
  h.holders--;
  setTimeout(() => { if (h.holders === 0 && h.engine) { h.engine.dispose(); h.engine = null; } }, 0);
}
