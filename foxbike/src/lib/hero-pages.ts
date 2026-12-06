import { navigation } from "@/data/navigation";

const heroSlugs = new Set<string>(
  navigation.filter((n) => n.subcategories.length).map((n) => n.slug)
);

/** Pages that render a full-bleed gradient hero the header should float over. */
export function isHeroPath(pathname: string) {
  return pathname === "/" || heroSlugs.has(pathname.slice(1));
}

export const HEADER_COMPACT_HEIGHT = 72;
