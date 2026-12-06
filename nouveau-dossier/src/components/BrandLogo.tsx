import { BRAND_LOGO, BRAND_NAME } from "@/content/brand";

// Transparent SVG with the previous logo's aspect ratio (571.55 × 270.28). It is
// an <img>, so the theme's own `.main-bar__logo img` / `.footer__info img`
// height rules size the slot exactly as they sized the real logo.
const EMPTY_SLOT =
  "data:image/svg+xml;utf8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 571.55 270.28"/>');

export default function BrandLogo({
  variant = "color",
  loading,
}: {
  variant?: "color" | "white";
  loading?: "lazy";
}) {
  const file = variant === "white" ? BRAND_LOGO.white : BRAND_LOGO.color;
  return file ? (
    <img src={file} alt={BRAND_NAME} loading={loading} />
  ) : (
    <img src={EMPTY_SLOT} alt="" aria-hidden="true" loading={loading} />
  );
}
