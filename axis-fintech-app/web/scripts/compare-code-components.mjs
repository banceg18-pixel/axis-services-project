// Phase 6: replays the same scripted scenarios on the original's 404 mini-game and on the clone's, through the
// harness (seeded Math.random + frozen clock), and compares the images (≤3 % pixels) and the visible game state.
// Captures the original's references on first run (Étape G) into reference/code-components/.
// Usage: node scripts/compare-code-components.mjs [--widths=1440,390] [--scenarios=idle,lost,played,pause] [--refresh-ref]
import fs from 'node:fs';
import path from 'node:path';
import { openPage, stabilize, advance, playInputs, launchBrowser, stopClone, ROOT } from './lib/harness.mjs';
import { comparePng } from './lib/compare.mjs';

const args = process.argv.slice(2);
const flag = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d;
const widths = flag('widths', '1440,390').split(',').map(Number);
const ROUTE = '/this-page-does-not-exist';   // unknown URL → the 404 page on both sides

// Space starts / launches, ←/→ move the paddle, P pauses (docs/COMPOSANTS-CODE.md).
const sweep = (from, to, key, every = 300) => Array.from({ length: Math.floor((to - from) / every) }, (_, i) =>
  ({ at: from + i * every, type: 'key', key: i % 2 ? 'ArrowLeft' : key }));
const SCENARIOS = {
  idle: { inputs: [], samples: [500] },
  lost: { inputs: [{ at: 300, type: 'key', key: 'Space' }], samples: [1500, 5000, 12000, 22000] },
  played: { inputs: [{ at: 300, type: 'key', key: 'Space' }, ...sweep(1000, 9000, 'ArrowRight')], samples: [2000, 5000, 9000] },
  pause: { inputs: [{ at: 300, type: 'key', key: 'Space' }, { at: 2500, type: 'key', key: 'p' }], samples: [3000] },
};
const names = flag('scenarios', Object.keys(SCENARIOS).join(',')).split(',');

const STATE = () => {
  const el = document.querySelector('[role="application"]');
  if (!el) return null;
  const root = el.closest('section') ?? el.parentElement;
  const r = el.getBoundingClientRect();
  return { rect: { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) },
    text: (root.textContent ?? '').replace(/\s+/g, ' ').trim(),
    best: localStorage.getItem('saro404.best'), badges: localStorage.getItem('saro404.badges') };
};

async function run(target, width, name, dir) {
  const sc = SCENARIOS[name];
  const browser = await launchBrowser();
  try {
    const { ctx, page } = await openPage({ target, route: ROUTE, width, browser, fastHar: true });
    await stabilize(page);
    // The loop is skipped while the play area is out of view (IO threshold 0.2).
    await page.evaluate(() => document.querySelector('[role="application"]')?.scrollIntoView({ block: 'center' }));
    await advance(page, 500);
    await page.evaluate(() => document.querySelector('[role="application"]')?.focus());
    const cdp = await ctx.newCDPSession(page);
    const states = [];
    let now = 0;
    for (const t of sc.samples) {
      const todo = sc.inputs.filter((i) => i.at > now && i.at <= t).map((i) => ({ ...i, at: i.at - now }));
      if (todo.length) await playInputs(page, todo);
      const spent = todo.length ? Math.max(...todo.map((i) => i.at)) : 0;
      await advance(page, t - now - spent);
      now = t;
      const st = await page.evaluate(STATE);
      if (!st) throw new Error('no [role="application"] on the page');
      const f = path.join(dir, `${t}.png`);
      fs.mkdirSync(dir, { recursive: true });
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png', clip: { ...st.rect, scale: 1 } });
      fs.writeFileSync(f, Buffer.from(shot.data, 'base64'));
      states.push({ t, text: st.text, best: st.best, badges: st.badges, file: path.relative(ROOT, f) });
    }
    await ctx.close();
    fs.writeFileSync(path.join(dir, 'state.json'), JSON.stringify(states, null, 1));
    return states;
  } finally { await browser.close().catch(() => {}); }
}

const rows = [];
for (const width of widths) for (const name of names) {
  const refDir = path.join(ROOT, `reference/code-components/break-404/${name}/${width}`);
  const cloneDir = path.join(ROOT, `compare/code-components/break-404/${name}/${width}`);
  let A;
  if (!fs.existsSync(path.join(refDir, 'state.json')) || args.includes('--refresh-ref')) A = await run('original', width, name, refDir);
  else A = JSON.parse(fs.readFileSync(path.join(refDir, 'state.json'), 'utf8'));
  const B = await run('clone', width, name, cloneDir);
  for (const a of A) {
    const b = B.find((x) => x.t === a.t);
    const fa = path.join(ROOT, a.file), fb = path.join(cloneDir, `${a.t}.png`);
    const px = fs.existsSync(fa) && fs.existsSync(fb)
      ? comparePng(fa, fb, path.join(cloneDir, `${a.t}_strip.png`)) : null;
    const sameState = !!b && b.text === a.text && b.best === a.best && b.badges === a.badges;
    const ratio = px ? +(px.ratio * 100).toFixed(2) : null;
    rows.push({ width, name, t: a.t, ratio, sameState, ok: ratio !== null && ratio <= 3 && sameState,
      original: a.text.slice(0, 120), clone: (b?.text ?? '').slice(0, 120) });
  }
  console.log(`${name} @${width}: ${rows.filter((r) => r.name === name && r.width === width && r.ok).length}/${A.length} OK`);
}
await stopClone();

const ko = rows.filter((r) => !r.ok);
const md = ['# Composants de code — comparaison', '',
  `Généré par \`scripts/compare-code-components.mjs\`. ${rows.length} instants comparés, ${rows.length - ko.length} OK, ${ko.length} KO.`,
  'Seuils MISSION §Phase 6 : images ≤ 3 % de pixels différents et état du jeu identique après chaque séquence d\'entrées.',
  '', 'Préchargeur : non reproduit à ce jour (aucun module trouvé dans les bundles, voir docs/COMPOSANTS-CODE.md).', '',
  '| Largeur | Scénario | t (ms) | Pixels | État identique | Statut |', '|---|---|---|---|---|---|'];
for (const r of rows) md.push(`| ${r.width} | ${r.name} | ${r.t} | ${r.ratio === null ? '—' : r.ratio + ' %'} | ${r.sameState ? 'oui' : 'non'} | ${r.ok ? 'OK' : 'KO'} |`);
if (ko.length) {
  md.push('', '## Écarts d\'état', '', '| Largeur | Scénario | t | Original | Clone |', '|---|---|---|---|---|');
  for (const r of ko.filter((x) => !x.sameState)) md.push(`| ${r.width} | ${r.name} | ${r.t} | ${r.original} | ${r.clone} |`);
}
fs.mkdirSync(path.join(ROOT, 'compare'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'compare/code-components.md'), md.join('\n') + '\n');
console.log(`→ compare/code-components.md (${rows.length} instants, ${ko.length} KO)`);
