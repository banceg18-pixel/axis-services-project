/**
 * Renders a sanitized content block extracted verbatim from the source site
 * (see scripts/extract-page-blocks.mjs) for pages that reuse the site's
 * WordPress "lazyblock" sections (rich text, images, timelines, etc.) without a
 * bespoke React template. Assets and internal links inside the HTML have
 * already been rewritten to local paths / site-relative routes at extraction
 * time — this component only trusts its own crawl-data output, never
 * third-party or user-supplied HTML.
 *
 * The block is injected with its own outer element intact, inside a
 * `display: contents` wrapper that adds no box of its own. An earlier version
 * re-created the outer tag from `tag` + `className` alone, which silently
 * dropped every other attribute the source markup carried — `id` (targeted by
 * theme.css rules such as `#main-header` and `#wrapper`, and by in-page
 * anchors), inline `style`, `data-*` hooks — and broke those sections' layout.
 */
export interface Block {
  tag: string;
  className: string;
  html: string;
}

export default function LegacyBlock({ block }: { block: Block }) {
  return (
    <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: block.html }} />
  );
}
