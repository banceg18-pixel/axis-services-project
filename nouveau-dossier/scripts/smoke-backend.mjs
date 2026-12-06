// End-to-end smoke test of the backend, the pages it drives and the site's links.
//
//   node scripts/smoke-backend.mjs                          (http://localhost:3000)
//   BASE_URL=http://localhost:3001 npm run smoke
//
// IMPORTANT — run it against an instance with e-mail sending switched off, or it
// will create real orders and, if SMTP is configured, send real e-mails:
//   SMTP_USER= SMTP_PASS= ORDER_ADMIN_TOKEN=smoke npm start -- -p 3001
//   ORDER_ADMIN_TOKEN=smoke BASE_URL=http://localhost:3001 npm run smoke
//
// The orders/appointments/messages it creates stay in data/runtime/ (they carry
// example.com addresses); delete data/runtime/ for a clean slate.
const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const TOKEN = process.env.ORDER_ADMIN_TOKEN ?? "";

let passed = 0;
const failures = [];
const timings = [];
/** Cookies the server hands out (the cart session travels this way). */
const jar = new Map();

const cookieHeader = () => [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");

function rememberCookies(response) {
  for (const cookie of response.headers.getSetCookie?.() ?? []) {
    const [pair] = cookie.split(";");
    const index = pair.indexOf("=");
    if (index > 0) jar.set(pair.slice(0, index).trim(), pair.slice(index + 1).trim());
  }
}

/** The app runs with `trailingSlash: true`; normalise so nothing 308-redirects. */
function withTrailingSlash(path) {
  const [pathname, query] = path.split("?");
  const isFile = /\.[a-z0-9]{2,5}$/i.test(pathname);
  const normalised = pathname.endsWith("/") || isFile ? pathname : `${pathname}/`;
  return query ? `${normalised}?${query}` : normalised;
}

async function call(method, path, body, { admin = true, raw = false } = {}) {
  const started = performance.now();
  const response = await fetch(`${BASE}${withTrailingSlash(path)}`, {
    method,
    headers: {
      ...(body ? { "content-type": "application/json" } : {}),
      ...(jar.size ? { cookie: cookieHeader() } : {}),
      ...(admin && TOKEN ? { "x-admin-token": TOKEN } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  rememberCookies(response);
  if (raw) {
    const buffer = Buffer.from(await response.arrayBuffer());
    return { status: response.status, buffer, headers: response.headers };
  }
  const text = await response.text();
  timings.push({ path, ms: performance.now() - started });
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* HTML responses are checked on their status and markup */
  }
  return { status: response.status, json, text, headers: response.headers };
}

async function check(label, fn) {
  try {
    const detail = await fn();
    passed++;
    console.log(`  ok   ${label}${detail ? ` — ${detail}` : ""}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    failures.push({ label, message });
    console.log(`  FAIL ${label} — ${message}`);
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function nextWeekday(from = 1) {
  const date = new Date();
  date.setDate(date.getDate() + from);
  while (date.getDay() === 0 || date.getDay() === 6) date.setDate(date.getDate() + 1);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function nextWeekend() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  while (date.getDay() !== 6) date.setDate(date.getDate() + 1);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Internal URLs found in an HTML page (links and static assets). */
function internalUrls(html, attrs = ["href", "src"]) {
  const found = new Set();
  for (const attr of attrs) {
    for (const match of html.matchAll(new RegExp(`${attr}="(/[^"#?]*)(?:[?#][^"]*)?"`, "g"))) {
      found.add(match[1]);
    }
  }
  return [...found];
}

const LEAK = /comptoir de l|comptoirdelor|goudprijs|goudwissel|goldwechsel|trustpilot/i;

async function main() {
  console.log(`Smoke backend — ${BASE}${TOKEN ? "" : "  (ORDER_ADMIN_TOKEN absent : le test du statut sera adapté)"}\n`);

  let products = [];
  let categories = [];
  let sample = null;
  let locationCount = 0;

  /* ---------------------------------------------------------- datasets */
  console.log("Données");

  await check("GET /api/health", async () => {
    const { status, json } = await call("GET", "/api/health");
    assert(status === 200, `statut ${status}`);
    assert(json.status === "ok", `jeux de données illisibles : ${json.missing?.join(", ")}`);
    locationCount = json.datasets.locations;
    return Object.entries(json.datasets).map(([k, v]) => `${k}=${v}`).join(" ");
  });

  await check("GET /api/products (liste complète)", async () => {
    const { status, json } = await call("GET", "/api/products?limit=200&facets=1");
    assert(status === 200, `statut ${status}`);
    assert(json.items.length > 0, "aucun produit");
    assert(json.facets, "facettes absentes");
    products = json.items;
    sample = products.find((p) => p.quantity > 0);
    assert(sample, "aucun produit en stock");
    return `${json.pagination.total} produits`;
  });

  await check("Produits : identifiants et chemins uniques", async () => {
    assert(new Set(products.map((p) => p.id)).size === products.length, "ids dupliqués");
    assert(new Set(products.map((p) => p.path)).size === products.length, "chemins dupliqués");
    assert(products.every((p) => p.price > 0), "prix nul ou manquant");
    assert(products.every((p) => p.images.length > 0), "produit sans image");
  });

  await check("GET /api/products : pagination", async () => {
    const one = await call("GET", "/api/products?limit=10&page=1");
    const two = await call("GET", "/api/products?limit=10&page=2");
    assert(one.json.pagination.pages > 1, "une seule page");
    const a = new Set(one.json.items.map((p) => p.id));
    assert(two.json.items.every((p) => !a.has(p.id)), "la page 2 répète la page 1");
    return `${one.json.pagination.pages} pages`;
  });

  await check("GET /api/products : filtres et tri", async () => {
    const asc = (await call("GET", "/api/products?sort=price-asc&limit=50")).json.items.map((p) => p.price);
    assert(asc.every((v, i) => i === 0 || v >= asc[i - 1]), "tri croissant faux");
    const gold = (await call("GET", "/api/products?metal=Or&limit=200")).json.items;
    assert(gold.length > 0 && gold.every((p) => p.features["Métal précieux"] === "Or"), "filtre métal faux");
    const stock = (await call("GET", "/api/products?inStock=1&limit=200")).json.items;
    assert(stock.every((p) => p.quantity > 0), "filtre stock faux");
    const range = (await call("GET", "/api/products?minPrice=100&maxPrice=1000&limit=200")).json.items;
    assert(range.every((p) => p.price >= 100 && p.price <= 1000), "filtre de prix faux");
    return `or=${gold.length}, en stock=${stock.length}, 100–1000 €=${range.length}`;
  });

  await check("GET /api/products/:id et par slug", async () => {
    const byId = await call("GET", `/api/products/${sample.id}`);
    assert(byId.status === 200 && byId.json.product.id === sample.id, "produit par id");
    const bySlug = await call("GET", `/api/products/${sample.slug}`);
    assert(bySlug.status === 200 && bySlug.json.product.id === sample.id, "produit par slug");
    const missing = await call("GET", "/api/products/99999999");
    assert(missing.status === 404, `inconnu → ${missing.status}`);
  });

  await check("GET /api/categories (arbre cohérent)", async () => {
    const { status, json } = await call("GET", "/api/categories");
    assert(status === 200, `statut ${status}`);
    categories = json.items;
    assert(categories.length > 0, "aucune catégorie");
    const known = new Set(categories.map((c) => c.path));
    for (const c of categories) {
      for (const child of c.childPaths) assert(known.has(child), `${c.path} → enfant inconnu ${child}`);
    }
    for (const p of products) assert(known.has(p.categoryPath), `${p.path} : catégorie inconnue`);
    return `${categories.length} catégories`;
  });

  await check("Compteurs de catégories exacts", async () => {
    for (const c of categories.filter((x) => x.childPaths.length === 0)) {
      const real = products.filter((p) => p.categoryPath === c.path).length;
      assert(real === c.productCount, `${c.path} : ${c.productCount} annoncés, ${real} réels`);
    }
  });

  await check("GET /api/search", async () => {
    const { status, json } = await call("GET", "/api/search?q=lingot");
    assert(status === 200, `statut ${status}`);
    assert(json.products.length > 0, "aucun produit trouvé");
    return `${json.totals.products} produits`;
  });

  await check("GET /api/catalog, /api/pages, /api/locations (vides admis)", async () => {
    for (const path of ["/api/catalog", "/api/pages?limit=5", "/api/locations"]) {
      const { status, json } = await call("GET", path);
      assert(status === 200, `${path} → ${status}`);
      assert(json && typeof json === "object", `${path} : réponse invalide`);
    }
    const locations = await call("GET", "/api/locations");
    assert(locations.json.items.length <= locationCount, "plus de bureaux que le compteur");
    return `bureaux=${locations.json.items.length}`;
  });

  await check("GET /api/prices", async () => {
    const { status, json } = await call("GET", "/api/prices");
    assert(status === 200, `statut ${status}`);
    assert(json.quotes.length === 4 && json.quotes.every((q) => q.pricePerGram > 0), "cotations invalides");
    const or = await call("GET", "/api/prices/or");
    assert(or.status === 200 && or.json.quote.metal === "gold", "cotation de l'or");
  });

  /* ------------------------------------------------- panier & commande */
  console.log("\nPanier et commande");

  await check("POST /api/cart (ajout) + session conservée", async () => {
    const { status, json } = await call("POST", "/api/cart", { path: sample.path, quantity: 2 });
    assert(status === 201, `statut ${status}`);
    assert(json.cart.totals.itemCount === 2 && json.cart.totals.total > 0, "totaux faux");
    const again = await call("GET", "/api/cart");
    assert(again.json.cart.lines.length === 1, "panier perdu entre deux requêtes");
    return `total ${json.cart.totals.total} €`;
  });

  await check("PATCH /api/cart (quantité) et retrait sans bureau → livraison", async () => {
    const { status, json } = await call("PATCH", "/api/cart", { path: sample.path, quantity: 1, method: "pickup" });
    assert(status === 200, `statut ${status}`);
    assert(json.cart.totals.itemCount === 1, `quantité ${json.cart.totals.itemCount}`);
    if (locationCount === 0) assert(json.shipping.method === "shipping", "retrait proposé sans bureau");
  });

  await check("POST /api/cart : produit inconnu refusé, rupture = sur commande", async () => {
    const unknown = await call("POST", "/api/cart", { path: "/boutique/inconnu/produit/", quantity: 1 });
    assert(unknown.status === 400, `inconnu → ${unknown.status}`);
    // Out of stock is not a refusal: such a product is orderable "sur commande"
    // (availableForOrder), as on the source shop. Its page must say so.
    const out = products.find((p) => p.quantity === 0 && p.availableForOrder);
    if (out) {
      const page = await call("GET", out.path);
      assert(page.text.includes("Sur commande"), "la fiche d'une rupture ne dit pas « Sur commande »");
      const added = await call("POST", "/api/cart", { path: out.path, quantity: 1 });
      assert(added.status === 201, `produit sur commande refusé (${added.status})`);
      await call("DELETE", `/api/cart?path=${encodeURIComponent(out.path)}`);
    }
  });

  await check("Panier : quantité limitée au stock, suppression de ligne", async () => {
    await call("DELETE", "/api/cart");
    const r = await call("POST", "/api/cart", { path: sample.path, quantity: sample.quantity + 50 });
    const qty = r.json?.cart?.lines?.[0]?.quantity ?? 0;
    assert(r.status >= 400 || qty <= sample.quantity, `${qty} articles pour un stock de ${sample.quantity}`);
    await call("POST", "/api/cart", { path: sample.path, quantity: 1 });
    const del = await call("DELETE", `/api/cart?path=${encodeURIComponent(sample.path)}`);
    assert(del.status === 200 && del.json.cart.lines.length === 0, "ligne non supprimée");
    await call("POST", "/api/cart", { path: sample.path, quantity: 1 });
  });

  let payments = null;
  await check("GET /api/payments", async () => {
    const { status, json } = await call("GET", "/api/payments");
    assert(status === 200, `statut ${status}`);
    assert(json.methods.shipping.length > 0, "aucun moyen de paiement proposé");
    if (!json.pickupAvailable) assert(json.methods.pickup.length === 0, "retrait proposé sans bureau");
    payments = json;
    return json.methods.shipping.map((m) => m.value).join(", ");
  });

  let orderReference = null;
  const customer = {
    firstName: "Jean",
    lastName: "Dupont",
    email: "jean.dupont@example.com",
    phone: "+33 6 00 00 00 00",
    deliveryMethod: "shipping",
    address: "1 rue de Test",
    postalCode: "75001",
    city: "Paris",
    country: "FR",
  };

  await check("POST /api/orders : validation et moyens de paiement", async () => {
    const empty = await call("POST", "/api/orders", { firstName: "Jean" });
    assert([400, 422].includes(empty.status) && empty.json.error, `champs manquants → ${empty.status}`);
    const card = await call("POST", "/api/orders", { ...customer, paymentMethod: "carte" });
    assert(card.status === 400, `moyen non proposé accepté (${card.status})`);
    const pickup = await call("POST", "/api/orders", { ...customer, deliveryMethod: "pickup", pickupLocationId: "x" });
    if (!payments.pickupAvailable) assert(pickup.status === 400, `retrait sans bureau accepté (${pickup.status})`);
  });

  await check("POST /api/orders (commande)", async () => {
    const { status, json } = await call("POST", "/api/orders", {
      ...customer,
      paymentMethod: payments.methods.shipping[0].value,
    });
    assert(status === 201, `statut ${status} — ${JSON.stringify(json)}`);
    assert(json.order.reference.startsWith("MJ-"), `référence inattendue : ${json.order.reference}`);
    assert(json.order.cart.totals.total > 0, "total nul");
    assert(json.invoiceUrl.endsWith("/invoice/"), "URL de facture sans barre finale");
    orderReference = json.order.reference;
    return `${orderReference} — ${json.order.cart.totals.total} € — mail : ${json.email.sent ? "envoyé" : json.email.skipped ?? json.email.error}`;
  });

  await check("Panier vidé après commande", async () => {
    const { json } = await call("GET", "/api/cart");
    assert(json.cart.lines.length === 0, "le panier n'a pas été libéré");
  });

  await check("GET /api/orders/:reference et facture PDF", async () => {
    const { status, json } = await call("GET", `/api/orders/${orderReference}`);
    assert(status === 200 && json.order.status === "awaiting_payment", `statut ${status}/${json?.order?.status}`);
    const pdf = await call("GET", `/api/orders/${orderReference}/invoice`, null, { raw: true });
    assert(pdf.status === 200, `facture → ${pdf.status}`);
    assert(pdf.buffer.subarray(0, 4).toString() === "%PDF", "la facture n'est pas un PDF");
    assert(pdf.headers.get("content-type")?.includes("pdf"), "type de contenu");
    return `${pdf.buffer.length} octets`;
  });

  await check("PATCH /api/orders/:reference : réservé à la boutique", async () => {
    const denied = await call("PATCH", `/api/orders/${orderReference}`, { status: "paid" }, { admin: false });
    if (TOKEN) assert(denied.status === 403, `sans jeton → ${denied.status}`);
    const ok = await call("PATCH", `/api/orders/${orderReference}`, { status: "paid" });
    assert(ok.status === 200 && ok.json.order.payment.status === "captured", `avec jeton → ${ok.status}`);
    return TOKEN ? "403 sans jeton, 200 avec" : "jeton absent (mode développement)";
  });

  await check("Une commande n'en écrase pas une autre", async () => {
    await call("POST", "/api/cart", { path: sample.path, quantity: 1 });
    const second = await call("POST", "/api/orders", { ...customer, paymentMethod: payments.methods.shipping[0].value });
    assert(second.status === 201, `2e commande : statut ${second.status}`);
    const ref2 = second.json.order.reference;
    assert(ref2 !== orderReference, "références identiques");
    const { json } = await call("GET", `/api/orders/?email=${customer.email}`);
    const ids = json.items.map((o) => o.id);
    assert(ids.every(Boolean) && new Set(ids).size === ids.length, "identifiants manquants ou dupliqués");
    const paid = json.items.filter((o) => [orderReference, ref2].includes(o.reference) && o.status === "paid");
    assert(paid.length === 1 && paid[0].reference === orderReference, "paiement mal attribué");
  });

  /* ------------------------------------------------------- formulaires */
  console.log("\nFormulaires");

  await check("POST /api/newsletter (double opt-in) et e-mail invalide", async () => {
    const email = `smoke-${Date.now()}@example.com`;
    const { status, json } = await call("POST", "/api/newsletter", { email });
    assert(status === 201 && json.status === "pending", `inscription → ${status}`);
    const confirm = await call("PATCH", "/api/newsletter", { email, action: "confirm" });
    assert(confirm.status === 200 && confirm.json.status === "confirmed", "confirmation");
    const bad = await call("POST", "/api/newsletter", { email: "pas-un-email" });
    assert(bad.status === 422, `invalide → ${bad.status}`);
  });

  await check("POST /api/contact", async () => {
    const { status, json } = await call("POST", "/api/contact", {
      firstName: "Marie",
      lastName: "Martin",
      email: "marie.martin@example.com",
      subject: "estimation",
      message: "Bonjour, je souhaite faire estimer une bague en or 18 carats.",
      consent: true,
    });
    assert(status === 201 && json.reference, `statut ${status}`);
    const bad = await call("POST", "/api/contact", { firstName: "x" });
    assert([400, 422].includes(bad.status), `invalide → ${bad.status}`);
  });

  await check("POST /api/estimations", async () => {
    const { status, json } = await call("POST", "/api/estimations", {
      material: "or", kind: "bijoux", karat: "18", weightGrams: 25, email: "marie.martin@example.com",
    });
    assert(status === 201, `statut ${status}`);
    assert(json.estimate.low > 0 && json.estimate.high > json.estimate.low, "fourchette invalide");
    return `${json.estimate.low} – ${json.estimate.high} €`;
  });

  await check("Rendez-vous : mois, créneaux du jour", async () => {
    const day = nextWeekday();
    const month = await call("GET", `/api/appointments?month=${day.slice(0, 7)}`);
    assert(month.status === 200 && month.json.days[day], "mois sans le jour demandé");
    assert(month.json.days[day].open && month.json.days[day].free > 0, "jour ouvré sans créneau libre");
    const slots = await call("GET", `/api/appointments?date=${day}`);
    assert(slots.status === 200 && slots.json.slots.length > 0, "aucun créneau");
    const weekend = await call("GET", `/api/appointments?date=${nextWeekend()}`);
    assert(weekend.json.closed === true, "week-end ouvert");
    const bad = await call("GET", "/api/appointments?date=n-importe-quoi");
    assert(bad.status === 400, `date invalide → ${bad.status}`);
    return `${slots.json.slots.length} créneaux le ${day}`;
  });

  await check("Rendez-vous : réservation, doublon, passé, week-end, trop loin", async () => {
    const date = nextWeekday(2);
    const slots = (await call("GET", `/api/appointments?date=${date}`)).json.slots;
    const slot = slots.filter((s) => s.available).at(-1);
    assert(slot, "aucun créneau libre");
    const booking = { date, time: slot.time, firstName: "Paul", lastName: "Durand", email: "paul.durand@example.com", purpose: "estimation" };
    const first = await call("POST", "/api/appointments", booking);
    assert(first.status === 201, `réservation → ${first.status} ${JSON.stringify(first.json)}`);
    const dup = await call("POST", "/api/appointments", booking);
    assert(dup.status === 400, `doublon accepté (${dup.status})`);
    const taken = (await call("GET", `/api/appointments?date=${date}`)).json.slots.find((s) => s.time === slot.time);
    assert(taken.available === false, "le créneau réservé reste libre");
    const past = await call("POST", "/api/appointments", { ...booking, date: "2020-01-06" });
    assert(past.status === 400, `passé accepté (${past.status})`);
    const weekend = await call("POST", "/api/appointments", { ...booking, date: nextWeekend() });
    assert(weekend.status === 400, `week-end accepté (${weekend.status})`);
    const far = await call("POST", "/api/appointments", { ...booking, date: "2099-01-05" });
    assert(far.status === 400, `date lointaine acceptée (${far.status})`);
    return `${date} ${slot.time}`;
  });

  /* --------------------------------------------- FAQ, actualités, emplois */
  console.log("\nContenus éditoriaux");

  let newsSlug = null;
  let jobSlug = null;

  await check("GET /api/faq, /api/news, /api/jobs", async () => {
    const faq = await call("GET", "/api/faq");
    const news = await call("GET", "/api/news?limit=2");
    const jobs = await call("GET", "/api/jobs");
    assert(faq.status === 200 && faq.json.items.length > 0, "FAQ vide");
    assert(news.status === 200 && news.json.items.length > 0, "actualités vides");
    assert(jobs.status === 200 && jobs.json.items.length > 0, "offres vides");
    const dates = news.json.items.map((n) => n.date);
    assert(dates.every((d, i) => i === 0 || d <= dates[i - 1]), "actualités non triées");
    newsSlug = news.json.items[0].slug;
    jobSlug = jobs.json.items[0].slug;
    return `faq=${faq.json.count} news=${news.json.count} jobs=${jobs.json.count}`;
  });

  await check("Détail actualité / offre, et 404", async () => {
    assert((await call("GET", `/api/news/${newsSlug}`)).status === 200, "actualité");
    assert((await call("GET", `/api/jobs/${jobSlug}`)).status === 200, "offre");
    assert((await call("GET", "/api/news/inconnue")).status === 404, "actualité inconnue");
    assert((await call("GET", "/api/jobs/inconnue")).status === 404, "offre inconnue");
  });

  await check("POST /api/applications (offre, spontanée, invalide, inconnue)", async () => {
    const base = { firstName: "Léa", lastName: "Petit", email: "lea.petit@example.com", message: "Bonjour, ma candidature." };
    const onJob = await call("POST", "/api/applications", { ...base, jobSlug });
    assert(onJob.status === 201 && onJob.json.application.jobSlug === jobSlug, `offre → ${onJob.status}`);
    const spontaneous = await call("POST", "/api/applications", base);
    assert(spontaneous.status === 201 && spontaneous.json.application.jobSlug === null, `spontanée → ${spontaneous.status}`);
    const invalid = await call("POST", "/api/applications", { firstName: "x" });
    assert([400, 422].includes(invalid.status), `invalide → ${invalid.status}`);
    const unknown = await call("POST", "/api/applications", { ...base, jobSlug: "poste-inexistant" });
    assert(unknown.status === 400, `offre inconnue → ${unknown.status}`);
  });

  /* -------------------------------------------------------------- pages */
  console.log("\nPages");

  const pages = [
    "/", "/boutique/", "/faq/", "/actualites/", `/actualites/${newsSlug}/`, "/offres-d-emploi/", `/offres-d-emploi/${jobSlug}/`,
    "/mentions-legales/", "/politique-de-confidentialite/", "/conditions-de-vente/", "/contact/", "/estimation-gratuite/",
    "/planifiez-votre-rendez-vous/", "/panier/", "/commande/", "/bureaux/", "/acheter/", "/vendre/", "/a-propos-de-nous/",
  ];
  const html = new Map();

  await check(`Pages principales (${pages.length}) : 200 et contenu`, async () => {
    for (const path of pages) {
      const { status, text } = await call("GET", path);
      assert(status === 200, `${path} → ${status}`);
      assert(text.includes("<h1") || path === "/" || path === "/panier/" || path === "/commande/", `${path} : pas de titre`);
      assert(text.length > 3000, `${path} : page trop courte`);
      html.set(path, text);
    }
  });

  await check("Pages inconnues → 404", async () => {
    for (const path of ["/nimporte-quoi/", "/actualites/inconnue/", "/offres-d-emploi/inconnue/", "/boutique/xx/yy/zz/"]) {
      const { status } = await call("GET", path);
      assert(status === 404, `${path} → ${status}`);
    }
  });

  await check(`Catégories (${categories.length}) et produits (${products.length}) : pages rendues`, async () => {
    for (const c of categories) {
      const { status, text } = await call("GET", c.path);
      assert(status === 200 && text.includes("product-grid"), `${c.path} → ${status}`);
    }
    for (const p of products) {
      const { status, text } = await call("GET", p.path);
      assert(status === 200 && text.includes("product-detail") && text.includes("Ajouter au panier"), `${p.path} → ${status}`);
    }
  });

  await check("Pagination, tri et filtre rendus sur une catégorie", async () => {
    const biggest = [...categories].sort((a, b) => b.productCount - a.productCount)[0];
    const p1 = await call("GET", biggest.path);
    const tiles = (t) => (t.match(/class="product-tile"/g) ?? []).length;
    assert(tiles(p1.text) === Math.min(24, biggest.productCount), `${tiles(p1.text)} tuiles page 1`);
    if (biggest.productCount > 24) {
      const p2 = await call("GET", `${biggest.path}page-2/`);
      const expected = Math.min(24, biggest.productCount - 24);
      assert(p2.status === 200 && tiles(p2.text) === expected, `page 2 : ${tiles(p2.text)} tuiles au lieu de ${expected}`);
    }
    for (const q of ["?sort=price-asc", "?sort=name-desc", "?inStock=1", "?metal=Or"]) {
      const r = await call("GET", `${biggest.path}${q}`);
      assert(r.status === 200, `${q} → ${r.status}`);
    }
    const search = await call("GET", "/boutique/zoeken/?q=lingot");
    assert(search.status === 200 && tiles(search.text) > 0, "recherche sans résultat");
  });

  await check("Formulaires rendus (contact, estimation, rendez-vous, candidature)", async () => {
    assert(html.get("/contact/").includes("contact-message"), "contact");
    assert(html.get("/estimation-gratuite/").includes("est-weight"), "estimation");
    assert(html.get("/planifiez-votre-rendez-vous/").includes("scheduler"), "calendrier de rendez-vous");
    assert(html.get(`/offres-d-emploi/${jobSlug}/`).includes("job-firstName"), "formulaire de candidature");
  });

  await check("Compteur d'emplacements affiché = données", async () => {
    const label = `${locationCount} emplacement${locationCount > 1 ? "s" : ""}`;
    assert(html.get("/bureaux/").includes(label), `« ${label} » absent de /bureaux/`);
  });

  /* ------------------------------------------- liens, ressources, marque */
  console.log("\nLiens, ressources et marque");

  await check("Aucune trace de l'ancien site dans les pages", async () => {
    const dirty = [];
    for (const [path, text] of html) {
      const visible = text.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
      const hit = visible.match(LEAK);
      if (hit) dirty.push(`${path} (« ${hit[0]} »)`);
    }
    assert(dirty.length === 0, dirty.join(", "));
  });

  await check("Tous les liens internes du site répondent (hors 404 voulus)", async () => {
    const links = new Set();
    for (const text of html.values()) {
      for (const href of internalUrls(text, ["href"])) {
        if (!href.startsWith("/api/") && !href.startsWith("/_next/") && !/\.[a-z0-9]{2,5}$/i.test(href)) links.add(href);
      }
    }
    const bad = [];
    for (const href of links) {
      const { status } = await call("GET", href);
      if (status >= 400) bad.push(`${href} → ${status}`);
    }
    assert(bad.length === 0, `${bad.length} lien(s) cassé(s) : ${bad.slice(0, 8).join(" | ")}`);
    return `${links.size} liens vérifiés`;
  });

  await check("Toutes les images et feuilles de style référencées existent", async () => {
    const sample = [pages[0], "/boutique/", products[0].path, "/contact/", "/planifiez-votre-rendez-vous/"];
    const urls = new Set();
    for (const path of sample) {
      const text = html.get(path) ?? (await call("GET", path)).text;
      for (const u of internalUrls(text, ["src"])) if (!u.startsWith("/_next/")) urls.add(u);
      for (const m of text.matchAll(/href="(\/[^"]+\.(?:css|ico|svg|png|jpe?g|webp))"/g)) urls.add(m[1]);
      for (const m of text.matchAll(/srcSet="(\/[^"\s,]+)/gi)) urls.add(m[1]);
    }
    const missing = [];
    for (const u of urls) {
      const r = await call("GET", u, null, { raw: true });
      if (r.status !== 200) missing.push(`${u} → ${r.status}`);
    }
    assert(missing.length === 0, `${missing.length} ressource(s) manquante(s) : ${missing.slice(0, 6).join(" | ")}`);
    return `${urls.size} ressources`;
  });

  await check("Logo : SVG (site) et PNG (e-mail, facture) servis", async () => {
    for (const file of ["maison-joubert.svg", "maison-joubert-white.svg", "maison-joubert.png"]) {
      const r = await call("GET", `/logo/${file}`, null, { raw: true });
      assert(r.status === 200 && r.buffer.length > 1000, `${file} → ${r.status}`);
    }
  });

  await check("Temps de réponse des pages (< 2 s)", async () => {
    const pagesTimings = timings.filter((t) => !t.path.startsWith("/api/") && !/\.[a-z0-9]{2,5}$/i.test(t.path));
    const slow = pagesTimings.filter((t) => t.ms > 2000);
    const worst = [...pagesTimings].sort((a, b) => b.ms - a.ms)[0];
    assert(slow.length === 0, `${slow.length} page(s) lentes : ${slow.slice(0, 4).map((t) => `${t.path} ${Math.round(t.ms)} ms`).join(", ")}`);
    return `plus lente : ${worst.path} ${Math.round(worst.ms)} ms`;
  });

  console.log(`\n${passed} test(s) réussis, ${failures.length} échec(s).`);
  if (failures.length) {
    for (const f of failures) console.log(`  - ${f.label} : ${f.message}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Le test s'est arrêté :", error);
  process.exitCode = 1;
});
