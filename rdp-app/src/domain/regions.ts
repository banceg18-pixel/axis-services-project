// Regions used to group cities on the public site.

export const REGIONS = ["europe", "northAmerica", "southAmerica", "africa", "middleEast", "asia", "oceania", "other"] as const;
export type Region = (typeof REGIONS)[number];

const BY_COUNTRY: Record<string, Region> = {};
const assign = (region: Region, codes: string) => codes.split(" ").forEach((c) => (BY_COUNTRY[c] = region));

assign("europe", "AD AL AT BA BE BG BY CH CY CZ DE DK EE ES FI FR GB GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS RU SE SI SK SM UA VA");
assign("northAmerica", "US CA MX");
assign("southAmerica", "AR BO BR CL CO EC PE PY UY VE");
assign("africa", "DZ EG GH KE MA NG SN TN ZA");
assign("middleEast", "AE BH IL JO KW OM QA SA TR");
assign("asia", "CN HK ID IN JP KR MY PH SG TH TW VN");
assign("oceania", "AU NZ");

export function regionOf(countryCode: string): Region {
  return BY_COUNTRY[countryCode.toUpperCase()] ?? "other";
}
