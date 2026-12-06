// Audit helper: evaluate a JS expression on a page after load (live original by default).
// Usage: node scripts/probe.mjs <route> "<expression>" [--width=1440] [--target=live|original|clone] [--wait=4000]
import { openPage, advance, closeBrowser, stopClone } from './lib/harness.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => args.find((a) => a.startsWith(`--${k}=`))?.split('=')[1] ?? d;
const [route, expr] = args.filter((a) => !a.startsWith('--'));
const { ctx, page } = await openPage({ target: opt('target', 'live'), route, width: +opt('width', 1440) });
await advance(page, +opt('wait', 4000));
const out = await page.evaluate(expr);
console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 1));
await ctx.close(); await closeBrowser(); await stopClone();
