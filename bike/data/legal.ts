import { brand } from "@/data/site";

/**
 * Legal documents — Legal notice, Privacy policy, Terms of sale.
 *
 * TODO before commercial launch: fill in `company` with the real registered
 * details of the operating company. Fields left empty are simply not shown,
 * so nothing fictitious is ever published.
 */
export const company = {
  legalName: "", // e.g. "FoxBike SAS"
  registration: "", // company registration number
  vatNumber: "", // VAT identification number
  registeredOffice: "", // full postal address of the registered office
  publicationDirector: "", // name of the publication director
};

export interface LegalSection {
  heading: string;
  body: string[];
  items?: string[];
}

export interface LegalDoc {
  slug: string;
  title: string;
  description: string;
  updated: string;
  sections: LegalSection[];
}

const companyLines = [
  company.legalName && `Company: ${company.legalName}`,
  company.registration && `Registration number: ${company.registration}`,
  company.vatNumber && `VAT number: ${company.vatNumber}`,
  company.registeredOffice && `Registered office: ${company.registeredOffice}`,
  company.publicationDirector && `Publication director: ${company.publicationDirector}`,
].filter(Boolean) as string[];

export const legalDocs: LegalDoc[] = [
  {
    slug: "legal-notice",
    title: "Legal Notice",
    description: `Publisher, hosting and intellectual-property information for the ${brand.name} website.`,
    updated: "November 2026",
    sections: [
      {
        heading: "Publisher",
        body: [
          `This website is published by ${brand.name}, ${brand.location}.`,
          `Contact: ${brand.email} — ${brand.phone}.`,
        ],
        items: companyLines.length ? companyLines : undefined,
      },
      {
        heading: "Hosting",
        body: [
          "The website is hosted by Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States — vercel.com.",
        ],
      },
      {
        heading: "Intellectual property",
        body: [
          `All content on this website (texts, photographs, videos, logos, layout) is the property of ${brand.name} or its partners and is protected by intellectual-property law. Any reproduction or reuse without prior written permission is prohibited.`,
        ],
      },
      {
        heading: "Liability",
        body: [
          "We take care to keep the information on this website accurate and up to date. Product photographs and specifications are provided for guidance and may differ slightly from the delivered product.",
          "This website may link to third-party websites. We have no control over their content and accept no responsibility for it.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    description: `How ${brand.name} collects, uses and protects your personal data (GDPR).`,
    updated: "November 2026",
    sections: [
      {
        heading: "Data controller",
        body: [
          `${brand.name} is the controller of the personal data collected on this website. For any question about your data, write to ${brand.email}.`,
        ],
      },
      {
        heading: "Data we collect",
        body: ["We only collect the data you give us directly:"],
        items: [
          "Contact form: name, email address, the bicycle you are interested in and your message.",
          "Checkout: name, email address, phone number (optional) and delivery address.",
          "Payment: payments are made by bank transfer through our payment-initiation partner Bridge. We never see or store your banking credentials.",
        ],
      },
      {
        heading: "Why we use it",
        body: ["Your data is used for the following purposes and legal bases:"],
        items: [
          "Answering your enquiries — our legitimate interest in responding to requests.",
          "Processing, delivering and invoicing your orders — performance of the sales contract.",
          "Keeping accounting records — legal obligation.",
        ],
      },
      {
        heading: "Retention",
        body: [
          "Contact enquiries are kept for up to 3 years after our last exchange. Order and invoicing data is kept for the period required by accounting law (10 years).",
        ],
      },
      {
        heading: "Sharing",
        body: [
          "Your data is never sold. It is shared only with the service providers needed to run the store: our hosting provider (Vercel), our payment partner (Bridge) and the carrier delivering your order.",
        ],
      },
      {
        heading: "Cookies and local storage",
        body: [
          "This website does not use advertising or tracking cookies. Your shopping cart is saved in your browser's local storage so that it survives a page reload; it never leaves your device until you place an order.",
          "Audience measurement relies on Vercel Web Analytics, which is cookieless and collects no personal data, so no consent banner is required.",
        ],
      },
      {
        heading: "Your rights",
        body: [
          `Under the GDPR you have the right to access, rectify, erase and port your data, and to restrict or object to its processing. To exercise these rights, write to ${brand.email}. You also have the right to lodge a complaint with your local data-protection authority.`,
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms & Conditions of Sale",
    description: `Ordering, payment, delivery, withdrawal and warranty terms for purchases from ${brand.name}.`,
    updated: "November 2026",
    sections: [
      {
        heading: "Scope",
        body: [
          `These terms apply to every order placed on the ${brand.name} website. Placing an order means accepting them in full.`,
        ],
      },
      {
        heading: "Products and prices",
        body: [
          "Products are those shown on the website on the day of the order, while stocks last. Prices are those displayed at the time the order is confirmed. Any delivery costs are shown before you confirm your order.",
        ],
      },
      {
        heading: "Ordering and payment",
        body: [
          "The order is final once payment has been confirmed. Payment is made by secure bank transfer initiated through our partner Bridge; you authorise it directly with your own bank.",
          "An order confirmation is sent to the email address provided at checkout.",
        ],
      },
      {
        heading: "Delivery",
        body: [
          "Orders are delivered to the address given at checkout. Delivery times are provided for guidance. Please check your parcel on receipt and report any damage to us without delay.",
        ],
      },
      {
        heading: "Right of withdrawal",
        body: [
          `Consumers have 14 days from receipt of their order to withdraw, without having to give a reason. To do so, write to ${brand.email}. The product must be returned complete and in its original condition; we refund the price paid within 14 days of being informed of your decision, and may withhold the refund until the product has been received.`,
        ],
      },
      {
        heading: "Warranty",
        body: [
          "All products benefit from the statutory warranty of conformity and the warranty against hidden defects provided for by law. Contact us for any warranty claim.",
        ],
      },
      {
        heading: "Contact",
        body: [`For any question about an order: ${brand.email} — ${brand.phone}.`],
      },
    ],
  },
];

export const getLegalDoc = (slug: string) => legalDocs.find((d) => d.slug === slug);
