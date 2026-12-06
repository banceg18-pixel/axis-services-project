// End-to-end test of the order → invoice → e-mail pipeline against a running
// server. Creates a real order, downloads its invoice PDF for preview, and
// reports whether the confirmation e-mail was sent.
//
//   node scripts/test-order-email.mjs                      cart + order + PDF
//   node scripts/test-order-email.mjs --to you@mail.com    override recipient
//   node scripts/test-order-email.mjs --resend CDO-XXXX    resend one order
import { writeFileSync } from "node:fs";
import path from "node:path";

const BASE = (process.env.BASE_URL ?? "http://localhost:3100").replace(/\/$/, "");
const TO = (process.argv.find((a) => a.startsWith("--to=")) ?? "").split("=")[1];
const RESEND = (process.argv.find((a) => a.startsWith("--resend=")) ?? "").split("=")[1];
const jar = new Map();

function cookies() {
  return [...jar.entries()].map(([k, v]) => `${k}=${v}`).join("; ");
}
async function api(method, urlPath, body) {
  const res = await fetch(`${BASE}${urlPath}`, {
    method,
    headers: {
      ...(body ? { "content-type": "application/json" } : {}),
      ...(jar.size ? { cookie: cookies() } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  for (const c of res.headers.getSetCookie?.() ?? []) {
    const [pair] = c.split(";");
    const i = pair.indexOf("=");
    if (i > 0) jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
  }
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* PDF or HTML */
  }
  return { status: res.status, json, res };
}

async function main() {
  if (RESEND) {
    const { status, json } = await api("POST", `/api/orders/${encodeURIComponent(RESEND)}/email/`);
    console.log(`Renvoi ${RESEND}: HTTP ${status}`, JSON.stringify(json?.email ?? json));
    return;
  }

  const products = await api("GET", "/api/products/?limit=1&inStock=1");
  const product = products.json.items[0];
  console.log(`Produit : ${product.name} (${product.price} €)`);

  await api("POST", "/api/cart/", { path: product.path, quantity: 1 });

  const order = await api("POST", "/api/orders/", {
    firstName: "Jean",
    lastName: "Testeur",
    email: TO || "client-test@example.com",
    phone: "+32 470 00 00 00",
    deliveryMethod: "shipping",
    address: "Rue de la Loi 1",
    postalCode: "1000",
    city: "Bruxelles",
    country: "BE",
    paymentMethod: "virement",
  });
  if (order.status !== 201) {
    console.log("Échec commande :", order.status, JSON.stringify(order.json));
    process.exit(1);
  }
  const ref = order.json.order.reference;
  console.log(`Commande : ${ref} — total ${order.json.order.cart.totals.total} €`);
  console.log(`E-mail   :`, JSON.stringify(order.json.email));

  // Fetched directly (not through api(), whose text() would consume the body).
  const invoiceRes = await fetch(
    `${BASE}/api/orders/${encodeURIComponent(ref)}/invoice/?download=1`,
    { headers: jar.size ? { cookie: cookies() } : {} }
  );
  if (invoiceRes.ok) {
    const buffer = Buffer.from(await invoiceRes.arrayBuffer());
    const out = path.join(process.cwd(), "crawl-data", `facture-${ref}.pdf`);
    writeFileSync(out, buffer);
    console.log(`Facture  : ${path.relative(process.cwd(), out)} (${(buffer.length / 1024).toFixed(0)} Ko)`);
  } else {
    console.log(`Facture  : HTTP ${invoiceRes.status}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
