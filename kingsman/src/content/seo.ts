import { EMAIL, site, WHATSAPP_URL } from "./kingsman";
import { media } from "./media.generated";
import { OFFERS, SHIPPING_COUNTRIES } from "./offers";

/**
 * Structured data (schema.org JSON-LD) for the home page, read by Google:
 * the brand (Organization), the site (WebSite), the product with its three
 * offers and prices (Product / Offer — eligible for merchant listings) and
 * the FAQ. Built from the same content as the page, so it never drifts.
 *
 * Deliberately left out: ratings (the 4.7/5 comes from Amazon, and Google's
 * guidelines forbid marking up reviews collected on another site) and
 * delivery times / return policy (still to be confirmed by the client).
 */
export function homeStructuredData() {
  const base = site.meta.siteUrl.replace(/\/$/, "");
  const abs = (path: string) => `${base}${path.startsWith("/") ? path : `/${path}`}`;
  const orgId = `${base}/#organization`;

  const organization = {
    "@type": "Organization",
    "@id": orgId,
    name: "Kingsman",
    url: `${base}/`,
    logo: abs(media.logo.fallback),
    email: EMAIL,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      email: EMAIL,
      url: WHATSAPP_URL,
      availableLanguage: ["French"],
    },
  };

  const website = {
    "@type": "WebSite",
    "@id": `${base}/#website`,
    url: `${base}/`,
    name: "Kingsman Candy",
    inLanguage: "fr-FR",
    publisher: { "@id": orgId },
  };

  const product = {
    "@type": "Product",
    "@id": `${base}/#product`,
    name: "Kingsman Candy",
    description: site.meta.description,
    brand: { "@type": "Brand", name: "Kingsman" },
    category: "Complément alimentaire",
    image: [abs(site.meta.ogImage), abs(media["box-front"].fallback), abs(media["sachet-hd"].fallback), abs(media["boxes-stack"].fallback)],
    offers: OFFERS.map((o) => {
      // cheapest way to receive it at home (pickup is not shipping)
      const shipping = Math.min(...o.deliveries.filter((d) => d.needsAddress).map((d) => d.amount));
      return {
        "@type": "Offer",
        name: `${o.name} — ${o.title}`,
        price: (o.amount / 100).toFixed(2),
        priceCurrency: "EUR",
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: `${base}/#offres`,
        seller: { "@id": orgId },
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: (shipping / 100).toFixed(2), currency: "EUR" },
          shippingDestination: SHIPPING_COUNTRIES.map((c) => ({ "@type": "DefinedRegion", addressCountry: c })),
        },
      };
    }),
  };

  const faq = site.faq
    ? {
        "@type": "FAQPage",
        "@id": `${base}/#faq`,
        mainEntity: site.faq.items.map((i) => ({
          "@type": "Question",
          name: i.q,
          acceptedAnswer: { "@type": "Answer", text: i.a },
        })),
      }
    : null;

  return { "@context": "https://schema.org", "@graph": [organization, website, product, ...(faq ? [faq] : [])] };
}
