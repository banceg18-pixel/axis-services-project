// Shopify Storefront API checkout. Only used when both env vars are set; otherwise the cart shows "store not connected".
const DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const TOKEN = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN;
const API_VERSION = "2024-07"; // same version as the original Framer Commerce calls

export const shopifyConfigured = () => Boolean(DOMAIN && TOKEN);

export type CheckoutLine = { merchandiseId: string; quantity: number };

/** Creates a Shopify cart with the given lines and returns its checkoutUrl. Throws on any API error. */
export async function createCheckout(lines: CheckoutLine[]): Promise<string> {
  if (!shopifyConfigured()) throw new Error("Shopify not configured");
  if (lines.some((l) => !l.merchandiseId)) throw new Error("Missing shopifyVariantId on a product (src/data/products.ts)");
  const res = await fetch(`https://${DOMAIN}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": TOKEN! },
    body: JSON.stringify({
      query: `mutation cartCreate($input: CartInput!) { cartCreate(input: $input) { cart { id checkoutUrl } userErrors { field message } } }`,
      variables: { input: { lines } },
    }),
  });
  if (!res.ok) throw new Error(`Shopify ${res.status}`);
  const json = await res.json();
  const errs = json?.data?.cartCreate?.userErrors;
  if (errs?.length) throw new Error(errs.map((e: { message: string }) => e.message).join(", "));
  const url = json?.data?.cartCreate?.cart?.checkoutUrl;
  if (!url) throw new Error("No checkoutUrl returned");
  return url;
}
