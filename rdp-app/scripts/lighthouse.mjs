// Lighthouse audit of the production build (docs/RDPFLEX_SPEC.md §13: mobile
// ≥ 90 in performance and accessibility on the home page). Starts the
// embedded Postgres and `next start` on port 3200 against the e2e database,
// runs Lighthouse (mobile preset) on the given paths, prints the scores and
// the main metrics. Run `npm run build` (and `npm run test:e2e` once, which
// creates the e2e database) first.
//   node scripts/lighthouse.mjs [/ /guide …] [--calibrate]
// --calibrate: Lighthouse applies a 4x CPU slowdown calibrated for a fast
// machine and warns when the host is about 2x slower (BenchmarkIndex < 1000,
// core/gather/driver/environment.js). On such a host the slowdown is scaled to
// 4 × BenchmarkIndex / 2000 (docs/throttling.md, "calibrating multipliers"),
// so the result approximates a run on the reference machine. The figure that
// counts remains PageSpeed Insights on the deployed site (docs/RUNBOOK.md).
import { execSync, spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DB, startPg } from "./pg.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 3200;
const base = `http://localhost:${PORT}`;
const args = process.argv.slice(2);
const calibrate = args.includes("--calibrate");
const given = args.filter((a) => a.startsWith("/"));
const paths = given.length ? given : ["/"];
const out = path.join(root, "test-results", "lighthouse");
mkdirSync(out, { recursive: true });

const pg = await startPg();
const env = {
  ...process.env,
  DATABASE_URL: `postgresql://${DB.user}:${DB.password}@localhost:${DB.port}/rdpflex_e2e?schema=public`,
  NEXT_PUBLIC_APP_URL: base,
};
const web = spawn("npx", ["next", "start", "-p", String(PORT)], { shell: true, stdio: "ignore", env });

const up = async () => {
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(`${base}/`)).ok) return true;
    } catch {
      // not yet
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
};

try {
  if (!(await up())) throw new Error("server did not start");
  // Warm-up, as on a live server: first render, then every optimized image of
  // the page (Next.js caches them per width and format; Chrome asks for AVIF).
  const accept = "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8";
  for (const p of paths) {
    const html = await (await fetch(`${base}${p}`)).text();
    const images = new Set([...html.matchAll(/\/_next\/image\?[^"\s,]+/g)].map((m) => m[0].replaceAll("&amp;", "&")));
    for (const src of images) await fetch(`${base}${src}`, { headers: { accept } });
  }
  for (const p of paths) {
    const file = path.join(out, `${p === "/" ? "home" : p.replaceAll("/", "_")}.json`);
    const run = (extra = "") => {
      execSync(
        `npx -y lighthouse@12 ${base}${p} --only-categories=performance,accessibility,best-practices,seo --output=json --output-path="${file}" --chrome-flags="--headless=new" --quiet ${extra}`,
        { stdio: "inherit" },
      );
      return JSON.parse(readFileSync(file, "utf8"));
    };
    let report = run();
    const benchmark = report.environment.benchmarkIndex;
    if (calibrate && benchmark < 2000) {
      const multiplier = Math.max(1, Math.round((4 * benchmark) / 2000 * 10) / 10);
      console.log(`${p}  default run: perf ${Math.round(report.categories.performance.score * 100)} (BenchmarkIndex ${Math.round(benchmark)}) → calibrated CPU slowdown ${multiplier}x`);
      report = run(`--throttling.cpuSlowdownMultiplier=${multiplier}`);
    }
    const score = (k) => Math.round(report.categories[k].score * 100);
    const metric = (k) => report.audits[k]?.displayValue ?? "—";
    console.log(
      `${p}  perf ${score("performance")} · a11y ${score("accessibility")} · best ${score("best-practices")} · seo ${score("seo")}  |  LCP ${metric("largest-contentful-paint")} · TBT ${metric("total-blocking-time")} · CLS ${metric("cumulative-layout-shift")} · FCP ${metric("first-contentful-paint")}`,
    );
    const observed = report.audits.metrics.details.items[0];
    console.log(`   observed (unthrottled): DCL ${observed.observedDomContentLoaded} ms · FCP ${observed.observedFirstContentfulPaint} ms · LCP ${observed.observedLargestContentfulPaint} ms`);
    const lcp = report.audits["largest-contentful-paint-element"]?.details?.items?.[0]?.items?.[0]?.node?.snippet;
    if (lcp) console.log(`   LCP element: ${lcp.slice(0, 160)}`);
    const failed = Object.values(report.audits)
      .filter((a) => a.score !== null && a.score < 0.9 && report.categories.accessibility.auditRefs.some((r) => r.id === a.id))
      .map((a) => a.id);
    if (failed.length) console.log(`   a11y to fix: ${failed.join(", ")}`);
  }
} finally {
  try {
    if (process.platform === "win32") execSync(`taskkill /pid ${web.pid} /T /F`, { stdio: "ignore" });
    else web.kill();
  } catch {
    // already stopped
  }
  await pg.stop();
}
