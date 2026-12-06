import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Renders a locally-downloaded SVG inline (not as an <img>) so that page CSS can
 * still target its internal paths — several theme icons (e.g. .diensten-icoon)
 * recolor on hover via `.toggle-fill{fill:...!important}` on nested <path> elements,
 * which only works when the SVG markup lives in the document, not behind an <img src>.
 */
export default function InlineSvg({
  publicPath,
  className,
}: {
  /** Path under /public, e.g. "/icons/services/service-buy.svg" */
  publicPath: string;
  className?: string;
}) {
  let svg = "";
  try {
    svg = readFileSync(path.join(process.cwd(), "public", publicPath), "utf-8");
  } catch {
    return null;
  }
  svg = svg.replace(/<\?xml[^>]*\?>\s*/, "");
  return <span className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
}
