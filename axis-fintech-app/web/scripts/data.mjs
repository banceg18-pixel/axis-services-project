// Génère la couche de données (content/*.md, src/data/*.ts) depuis src/generated/pages/*.json.
// Relançable : écrase les fichiers générés. N'invente rien : tout vient de l'arbre (variante desktop uniquement).
// Usage : node scripts/data.mjs
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = path.resolve(import.meta.dirname, '..');
const PAGES = path.join(ROOT, 'src/generated/pages');
const out = (rel, s) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

// --- arbre -----------------------------------------------------------------------------------------
function load(slug) {
  const p = JSON.parse(fs.readFileSync(path.join(PAGES, slug + '.json'), 'utf8'));
  // Desktop = media query "(min-width: 1200px)" ; les nœuds portant hidden-<hash desktop> sont les doublons tablette/téléphone.
  const hidden = new Set(p.breakpoints.filter((b) => /min-width: 1200px/.test(b.mediaQuery) && !/max-width/.test(b.mediaQuery)).map((b) => 'hidden-' + b.hash));
  assert.ok(hidden.size, `${slug}: aucun breakpoint desktop`);
  const prune = (n) => {
    if (typeof n === 'string') return n;
    if (!n || typeof n !== 'object') return null;
    if (String(n.a?.class || '').split(/\s+/).some((c) => hidden.has(c))) return null;
    const c = Array.isArray(n.c) ? n.c.map(prune).filter((x) => x !== null) : n.c;
    return { ...n, c };
  };
  return { ...p, body: (Array.isArray(p.body) ? p.body : [p.body]).map(prune).filter(Boolean) };
}
const kids = (n) => (n && typeof n === 'object' && Array.isArray(n.c) ? n.c : []);
const name = (n) => n?.a?.['data-framer-name'];
function all(root, pred, acc = []) {
  for (const n of Array.isArray(root) ? root : [root]) {
    if (!n || typeof n !== 'object') continue;
    if (pred(n)) acc.push(n);
    all(kids(n), pred, acc);
  }
  return acc;
}
const first = (root, pred) => all(root, pred)[0];
const byName = (root, nm) => first(root, (n) => name(n) === nm);
const leaves = (n) => (typeof n === 'string' ? [n] : kids(n).flatMap(leaves));
const text = (n) => (n ? leaves(n).join('').replace(/\s+/g, ' ').trim() : '');
const words = (n) => (n ? leaves(n).map((s) => s.trim()).filter(Boolean).join(' ') : ''); // titres découpés mot par mot en <span>
const textOf = (root, nm) => text(byName(root, nm));
const img = (n) => first(n, (x) => x.t === 'img')?.a?.src;

// --- Markdown ------------------------------------------------------------------------------------
function inline(n) {
  if (typeof n === 'string') return n;
  const inner = kids(n).map(inline).join('');
  if (n.t === 'strong' || n.t === 'b') return `**${inner}**`;
  if (n.t === 'em' || n.t === 'i') return `*${inner}*`;
  if (n.t === 'a') return `[${inner}](${n.a?.href})`;
  if (n.t === 'br') return '  \n';
  return inner;
}
function blocks(n) {
  if (typeof n === 'string') return n.trim() ? [n.trim()] : [];
  const h = /^h([1-6])$/.exec(n.t);
  if (h) return ['#'.repeat(+h[1]) + ' ' + inline(n).trim()]; // h4 = citation stylée dans l'original : on garde le niveau
  if (n.t === 'p') return [inline(n).trim()];
  if (n.t === 'ul' || n.t === 'ol')
    return [kids(n).filter((li) => li.t === 'li').map((li, i) => `${n.t === 'ol' ? `${i + 1}.` : '-'} ${kids(li).map(inline).join(' ').replace(/\s+/g, ' ').trim()}`).join('\n')];
  if (n.t === 'blockquote') return [blocks({ c: kids(n) }).join('\n\n').split('\n').map((l) => '> ' + l).join('\n')];
  return kids(n).flatMap(blocks);
}
const yaml = (fm) => '---\n' + Object.entries(fm).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join('\n') + '\n---\n'; // JSON ⊂ YAML 1.2
const articleBody = (root) => first(root, (n) => name(n) === 'Body' && all(n, (x) => x.t === 'h2').length > 0);
const metaDesc = (p) => p.meta?.metas?.find((m) => m.key === 'description')?.content;
const slugs = (prefix) => fs.readdirSync(PAGES).filter((f) => f.startsWith(prefix)).map((f) => f.slice(0, -5));

// --- 1. Articles de blog ----------------------------------------------------------------------------
const blog = [];
for (const s of slugs('blog_')) {
  const p = load(s);
  const fm = {
    title: words(first(byName(p.body, 'Title'), (n) => n.t === 'h1')),
    slug: s.slice(5),
    category: textOf(p.body, 'Category Pill'),
    date: textOf(p.body, 'Date'),
    readTime: textOf(p.body, 'Read Time'),
    author: textOf(p.body, 'Author'),
    excerpt: textOf(p.body, 'Excerpt'),
    cover: img(byName(p.body, 'Cover')) ?? img(p.body),
    metaTitle: p.meta?.title,
    metaDescription: metaDesc(p),
    demo: true,
  };
  for (const k of ['title', 'category', 'date', 'author', 'cover']) assert.ok(fm[k], `${s}: champ ${k} vide`);
  const body = articleBody(p.body);
  assert.ok(body, `${s}: corps introuvable`);
  out(`content/blog/${fm.slug}.md`, yaml(fm) + '\n' + blocks(body).join('\n\n') + '\n');
  blog.push(fm);
}

// --- 2. Études de cas -------------------------------------------------------------------------------
const DETAILS = { COMPANY: 'company', INDUSTRY: 'industry', 'COMPANY SIZE': 'companySize', HEADQUARTERS: 'headquarters', PRODUCTS: 'products' };
const cases = [];
for (const s of slugs('solutions_')) {
  const p = load(s);
  const details = {};
  for (const row of all(p.body, (n) => kids(n).some((k) => name(k) === 'Text' && DETAILS[text(k)]))) {
    const label = kids(row).find((k) => name(k) === 'Text' && DETAILS[text(k)]);
    details[DETAILS[text(label)]] = kids(row).filter((k) => k !== label).map(text).join(' ').trim();
  }
  const quotes = all(p.body, (n) => name(n) === 'Quote');
  const fm = {
    title: words(first(byName(p.body, 'Title'), (n) => n.t === 'h1')),
    slug: s.slice(10),
    company: details.company,
    industry: details.industry || textOf(p.body, 'Industry Pill'),
    companySize: details.companySize,
    headquarters: details.headquarters,
    products: details.products,
    summary: textOf(p.body, 'Summary'),
    cover: img(byName(p.body, 'Cover')) ?? img(p.body),
    metrics: [1, 2, 3].map((i) => ({ value: textOf(p.body, `Metric ${i} Value`), label: textOf(p.body, `Metric ${i} Label`) })),
    quote: text(quotes.at(-1)),
    quoteAuthor: textOf(p.body, 'Quote Author'),
    quoteRole: textOf(p.body, 'Quote Role'),
    metaTitle: p.meta?.title,
    metaDescription: metaDesc(p),
    demo: true,
  };
  for (const k of ['title', 'company', 'industry', 'companySize', 'headquarters', 'products', 'summary', 'cover', 'quote', 'quoteAuthor']) assert.ok(fm[k], `${s}: champ ${k} vide`);
  assert.ok(fm.metrics.every((m) => m.value && m.label), `${s}: indicateurs incomplets`);
  const body = articleBody(p.body);
  assert.ok(body, `${s}: corps introuvable`);
  out(`content/solutions/${fm.slug}.md`, yaml(fm) + '\n' + blocks(body).join('\n\n') + '\n');
  cases.push(fm);
}

// --- 3. src/data ------------------------------------------------------------------------------------
const HEAD = '// Généré par scripts/data.mjs depuis src/generated/pages/*.json (variante desktop). Ne pas éditer à la main : relancer le script.\n// Contenu de démonstration du template Saro (`demo: true`) : à remplacer avant publication (voir npm run check:launch).\n';
const AUTHOR = /viyako|"https:\/\/(www\.)?(linkedin|dribbble|instagram|x)\.com\/?"/i; // liens et contacts de l'auteur du template
const json = (v) => JSON.stringify(v, null, 2).replace(/^.*$/gm, (l) => (AUTHOR.test(l) ? l + ' // TODO: remplacer' : l));
const ts = (file, exportsObj) => out(`src/data/${file}`, HEAD + Object.entries(exportsObj).map(([k, v]) => `\nexport const ${k} = ${json(v)} as const;\n`).join(''));

// FAQ par page
const faq = {};
for (const s of fs.readdirSync(PAGES).map((f) => f.slice(0, -5))) {
  // Une entrée FAQ = un nœud qui a pour enfants directs « Header » (question h5) et « Answer ».
  const items = all(load(s).body, (n) => kids(n).some((k) => name(k) === 'Header') && kids(n).some((k) => name(k) === 'Answer'))
    .map((n) => ({ question: text(kids(n).find((k) => name(k) === 'Header')), answer: text(kids(n).find((k) => name(k) === 'Answer')), demo: true }));
  if (items.length) {
    assert.ok(items.every((i) => i.question && i.answer), `${s}: question FAQ sans réponse`);
    faq[s] = items;
  }
}
ts('faq.ts', { faq });

// Tarifs
const pricing = load('pricing');
const plans = ['Starter', 'Growth', 'Scale'].map((nm) => {
  const card = byName(pricing.body, `${nm} Plan`);
  assert.ok(card, `plan ${nm} introuvable`);
  const priceTexts = kids(byName(card, 'Price')).map(text).filter(Boolean);
  const cta = first(card, (n) => n.t === 'a');
  const notes = kids(card).filter((k) => name(k) === 'Text').map(text);
  return {
    name: nm,
    badge: textOf(byName(card, 'Top'), 'Pill') || null,
    price: priceTexts[0],
    unit: priceTexts[1] ?? null,
    note: notes[0],
    description: notes[1],
    emailPlaceholder: textOf(card, 'Email') || null,
    cta: { label: text(byName(cta, 'Label')), href: cta?.a?.href },
    groups: all(card, (n) => name(n) === 'Group').map((g) => ({
      title: text(kids(g).find((k) => name(k) === 'Text')),
      items: all(g, (n) => name(n) === 'Item').map(text),
    })),
    demo: true,
  };
});
const table = [];
for (const n of all(pricing.body, (x) => name(x) === 'Category' || name(x) === 'Row')) {
  if (name(n) === 'Category') { const h = first(n, (x) => x.t === 'h3'); if (h) table.push({ category: text(h), rows: [] }); continue; }
  if (!table.length) continue;
  const cells = kids(n).filter((k) => name(k) === 'Cell');
  if (cells.length !== 3) continue;
  table.at(-1).rows.push({ feature: text(kids(n)[0]), values: cells.map((c) => text(c) || (byName(c, 'Check') ? true : null)) });
}
assert.ok(table.length >= 5 && table.every((c) => c.rows.length), 'tableau comparatif incomplet');
const feeMeta = all(pricing.body, (n) => name(n) === 'Meta' && kids(n).filter((k) => name(k) === 'Text').length === 2);
const feeVal = all(pricing.body, (n) => name(n) === 'Value');
assert.equal(feeMeta.length, feeVal.length, 'frais : libellés/valeurs désalignés');
const toggle = all(pricing.body, (n) => name(n) === 'Label' && ['Monthly', 'Yearly'].includes(text(n))).map(text);
ts('pricing.ts', {
  billing: {
    options: [...new Set(toggle)],
    discountPill: textOf(byName(pricing.body, 'Pill'), 'Text') || null,
    // Seuls les prix rendus côté serveur sont lisibles : « Billed yearly · save $36 per user » sous Growth => mode Yearly.
    readableMode: 'Yearly',
    monthly: 'à relever à l’interaction (autre session : clic sur le toggle Monthly)',
  },
  plans,
  comparison: table.map((c) => ({ ...c, demo: true })),
  fees: feeMeta.map((m, i) => ({ item: text(kids(m)[0]), detail: text(kids(m)[1]), saro: text(feeVal[i]), demo: true })),
});

// Équipe et investisseurs (about)
const about = load('about');
const team = all(about.body, (n) => n.t === 'a' && byName(n, 'Name') && byName(n, 'Role')).map((a) => ({
  name: textOf(a, 'Name'),
  role: textOf(a, 'Role'),
  location: textOf(a, 'Location'),
  photo: img(a),
  linkedin: a.a.href, // racine de linkedin.com dans le template
  demo: true,
}));
assert.ok(team.length >= 4, 'équipe introuvable');
const backed = first(about.body, (n) => kids(n).some((k) => name(k) === 'Backed By'));
const investors = all(backed, (n) => n.t === 'h5').map((h) => ({ name: text(h), demo: true }));
assert.ok(investors.length, 'investisseurs introuvables');
ts('team.ts', { team, investors });

// Postes ouverts (about#careers)
const careers = all(about.body, (n) => n.t === 'a' && byName(n, 'Team') && byName(n, 'Type')).map((a) => ({
  title: text(first(a, (n) => name(n) === 'Title')),
  team: textOf(a, 'Team'),
  location: textOf(a, 'Location'),
  type: textOf(a, 'Type'),
  href: a.a.href,
  demo: true,
}));
assert.ok(careers.length, 'postes introuvables');
const careersEmail = first(about.body, (n) => n.t === 'a' && /^mailto:/.test(n.a?.href || ''))?.a.href.slice(7);
ts('careers.ts', { careers, careersContact: { prompt: text(byName(about.body, 'Email')?.c?.[0]), email: careersEmail } });

// Témoignages : cartes « citation, photo, nom, rôle, ·, entreprise » (home + customers), dédoublonnées
const testimonials = [];
for (const s of ['index', 'customers']) {
  const isCard = (n) => { const l = leaves(n).map((x) => x.trim()).filter(Boolean); return l.length === 5 && l[3] === '·' && all(n, (x) => x.t === 'img').length === 1; };
  for (const c of all(load(s).body, (n) => isCard(n) && !kids(n).some(isCard))) {
    const [quote, nm, role, , company] = leaves(c).map((x) => x.trim()).filter(Boolean);
    const t = testimonials.find((x) => x.quote === quote && x.name === nm);
    if (t) { if (!t.pages.includes(s)) t.pages.push(s); } else testimonials.push({ quote, name: nm, role, company, photo: img(c), pages: [s], demo: true });
  }
}
assert.ok(testimonials.length >= 5, 'témoignages introuvables');
const contact = load('contact');
const qc = byName(contact.body, 'Quote Card');
const contactQuote = qc && { company: text(kids(qc)[0]), quote: text(kids(qc)[1]), name: leaves(byName(qc, 'Meta')).map((x) => x.trim()).filter(Boolean)[0], role: leaves(byName(qc, 'Meta')).map((x) => x.trim()).filter(Boolean)[1], photo: img(qc), demo: true };
const customersPage = load('customers');
const customerLogos = all(customersPage.body, (n) => name(n) && first(n, (x) => x.t === 'h5') && text(n) === name(n)).map((n) => ({ name: text(n), demo: true }));
ts('testimonials.ts', {
  rating: { text: first(load('index').body, (n) => name(n) === 'Rating') ? textOf(load('index').body, 'Rating') : null, demo: true },
  testimonials,
  contactQuote,
  customerLogos,
  caseStudyCompanies: cases.map((c) => ({ name: c.company, demo: true })),
});

// Bureaux (contact)
const offices = all(contact.body, (n) => kids(n).some((k) => name(k) === 'Top') && kids(n).some((k) => name(k) === 'Bottom') && img(n)).map((o) => ({
  label: text(first(byName(o, 'Top'), (n) => name(n) === 'Text')),
  timezone: textOf(o, 'Pill'),
  city: text(first(byName(o, 'Bottom'), (n) => n.t === 'h3')),
  address: text(first(byName(o, 'Bottom'), (n) => n.t === 'p')),
  photo: img(o),
  demo: true,
}));
assert.equal(offices.length, 3, 'bureaux : 3 attendus');
ts('offices.ts', { offices });

// Config du site : liens et contacts de l'auteur du template, tels que relevés dans le pied de page.
const footerLinks = new Map(all(load('index').body, (n) => n.t === 'a' && /^https?:/.test(n.a?.href || '') && name(n) === 'Footer').map((a) => [textOf(a, 'Label') || text(a), a.a.href]));
const emails = [...new Set(fs.readdirSync(PAGES).flatMap((f) => fs.readFileSync(path.join(PAGES, f), 'utf8').match(/mailto:[^"#?]+/g) || []))].map((m) => m.slice(7));
assert.equal(emails.length, 1, 'plusieurs e-mails de contact : à trancher');
const cfg = `${HEAD}
export const siteConfig = {
  name: "Saro", // TODO: remplacer
  url: "https://sarofinance.framer.website", // TODO: remplacer (URL de production)
  contactEmail: ${JSON.stringify(emails[0])}, // TODO: remplacer (e-mail de l'auteur du template)
  socials: {
${[...footerLinks].map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}, // TODO: remplacer`).join('\n')}
  },
  // Crédit requis par la licence du template (Framer Marketplace) : à conserver.
  credit: { label: "Built by Viyako" },
  // Point d'envoi des formulaires (contact, newsletter). Vide = formulaires désactivés.
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "",
  demo: true,
} as const;
`;
assert.ok(footerLinks.size >= 4, 'liens sociaux introuvables');
out('src/data/site.config.ts', cfg);

console.log(`blog: ${blog.length} articles · études de cas: ${cases.length} · FAQ: ${Object.values(faq).flat().length} questions sur ${Object.keys(faq).length} pages (${Object.entries(faq).map(([k, v]) => `${k}=${v.length}`).join(', ')})`);
console.log(`tarifs: ${plans.length} plans, ${table.reduce((a, c) => a + c.rows.length, 0)} lignes comparatives, ${feeMeta.length} frais · équipe: ${team.length} · investisseurs: ${investors.length} · postes: ${careers.length} · témoignages: ${testimonials.length} (+1 contact) · logos clients: ${customerLogos.length} · bureaux: ${offices.length} · réseaux: ${footerLinks.size}`);
