import LegacyBlock, { type Block } from "./LegacyBlock";
import LegacyWidgets from "./LegacyWidgets";
import LocationFinder from "./LocationFinder/LocationFinder";
import MetalPrices from "./MetalPrices";
import CompanyInfoSection from "./CompanyInfoSection";
import AppointmentForm from "./forms/AppointmentForm";
import ContactForm from "./forms/ContactForm";
import EstimationForm from "./forms/EstimationForm";
import { getLocations } from "@/server/locations";
import { metalForRoute } from "@/server/price-routes";

/**
 * Renders a replicated page's extracted blocks, swapping the ones whose
 * behaviour lives server-side for their working React counterparts.
 *
 * The crawl captured the source site's markup, so its branch finder, contact
 * form, appointment form and price widgets came over as inert HTML. Each entry
 * below restores the real workflow on top of the local backend while leaving
 * the surrounding editorial content untouched.
 */

/** The WordPress "lazyblock" that holds a form on the source page. */
function isFormBlock(block: Block): boolean {
  return /\bformulier\b/.test(block.className) && /<form/i.test(block.html);
}

function isLocationFinderBlock(block: Block): boolean {
  return /locatiezoeker/.test(block.className);
}

function isGraphBlock(block: Block): boolean {
  return /(?:graph|chart|koers|cours|price[-_]chart)/i.test(`${block.className} ${block.html}`);
}

export default function PageBlocks({ route, blocks }: { route: string; blocks: Block[] }) {
  const metal = metalForRoute(route);

  const appointmentLocations = getLocations()
    .filter((location) => !location.disabled)
    .map(({ id, title, city, zipcode }) => ({ id, title, city, zipcode }))
    .sort((a, b) => a.title.localeCompare(b.title, "fr"));

  const rendered = blocks.map((block, index) => {
    if (isGraphBlock(block)) return null;
    if (isLocationFinderBlock(block)) {
      return <LocationFinder key={index} />;
    }
    if (isFormBlock(block)) {
      if (route === "/contact/") return <ContactForm key={index} />;
      if (route === "/planifiez-votre-rendez-vous/") {
        return <AppointmentForm key={index} locations={appointmentLocations} />;
      }
    }
    return <LegacyBlock key={index} block={block} />;
  });

  // Pages that carry no form on the source site but whose workflow is now
  // available locally get the matching widget injected after their header.
  if (route === "/contact/") {
    rendered.push(<CompanyInfoSection key="company-info" />);
  }
  if (route === "/estimation-gratuite/") {
    rendered.splice(1, 0, <EstimationForm key="estimation-form" />);
  }
  if (metal) {
    rendered.splice(1, 0, <MetalPrices key="metal-prices" highlight={metal} />);
  }

  return (
    <>
      {rendered}
      {/* Re-animates the Swiper tracks, tabs and collapses inside the blocks. */}
      <LegacyWidgets />
    </>
  );
}
