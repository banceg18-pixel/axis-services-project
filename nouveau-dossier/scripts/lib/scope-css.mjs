// Rewrites a full-site stylesheet so it only applies inside one wrapper
// element. The replica serves three different sites' markup (PrestaShop,
// pre-owned, auction platform) under the WordPress header and footer; loading
// their stylesheets unscoped would let their `body`, `.container` and `.row`
// rules restyle the shared chrome.
//
// The transform walks the declaration blocks rather than regex-replacing
// selectors blindly, so at-rules keep their own semantics:
//   - @keyframes / @font-face / @page / @property: left untouched
//   - @media / @supports / @layer / @container: recursed into
//   - everything else: each selector in the list is prefixed with `scope`,
//     with `html`, `body` and `:root` collapsing onto the wrapper itself.

const PASSTHROUGH_AT_RULES = /^@(keyframes|-\w+-keyframes|font-face|page|property|counter-style|font-feature-values|viewport|charset|import|namespace)/i;
const NESTED_AT_RULES = /^@(media|supports|layer|container|document|-\w+-keyframes)?/i;

/** Splits a selector list on top-level commas (ignoring those inside parens). */
function splitSelectors(list) {
  const out = [];
  let depth = 0;
  let current = "";
  let quote = null;
  for (const char of list) {
    if (quote) {
      current += char;
      if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      current += char;
      continue;
    }
    if (char === "(" || char === "[") depth++;
    else if (char === ")" || char === "]") depth--;
    if (char === "," && depth === 0) {
      out.push(current);
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim()) out.push(current);
  return out;
}

function scopeSelector(selector, scope) {
  const trimmed = selector.trim();
  if (!trimmed) return trimmed;

  // Nothing to scope: already relative to the wrapper, or a keyframe stop.
  if (trimmed.startsWith(scope)) return trimmed;
  if (/^\d|^from$|^to$/i.test(trimmed)) return trimmed;

  // `html`, `body` and `:root` become the wrapper itself so their page-level
  // declarations (font, colour, background) still reach the scoped subtree.
  const root = trimmed.match(/^(html|body|:root)\b((?::[\w-]+(?:\([^)]*\))?)*)\s*(.*)$/i);
  if (root) {
    const rest = root[3].trim();
    const pseudo = root[2] ?? "";
    return rest ? `${scope}${pseudo} ${rest}` : `${scope}${pseudo}`;
  }

  // Selectors that start with a pseudo-element on the page itself.
  if (/^::?(before|after|selection|placeholder|-webkit-scrollbar)/i.test(trimmed)) {
    return `${scope}${trimmed}`;
  }

  return `${scope} ${trimmed}`;
}

/**
 * @param {string} css   stylesheet source
 * @param {string} scope wrapper selector, e.g. ".site-shop"
 */
export function scopeCss(css, scope) {
  let out = "";
  let buffer = "";
  let index = 0;

  const readBlock = (start) => {
    // Returns the index just past the matching closing brace of css[start] ('{').
    let depth = 0;
    let quote = null;
    for (let i = start; i < css.length; i++) {
      const char = css[i];
      if (quote) {
        if (char === quote && css[i - 1] !== "\\") quote = null;
        continue;
      }
      if (char === '"' || char === "'") {
        quote = char;
        continue;
      }
      if (char === "/" && css[i + 1] === "*") {
        const end = css.indexOf("*/", i + 2);
        i = end === -1 ? css.length : end + 1;
        continue;
      }
      if (char === "{") depth++;
      else if (char === "}") {
        depth--;
        if (depth === 0) return i + 1;
      }
    }
    return css.length;
  };

  while (index < css.length) {
    const char = css[index];

    if (char === "/" && css[index + 1] === "*") {
      const end = css.indexOf("*/", index + 2);
      const stop = end === -1 ? css.length : end + 2;
      out += buffer + css.slice(index, stop);
      buffer = "";
      index = stop;
      continue;
    }

    if (char === ";" && buffer.trim().startsWith("@")) {
      // At-rule without a block (@charset, @import, @namespace).
      out += `${buffer}${char}`;
      buffer = "";
      index++;
      continue;
    }

    if (char === "{") {
      const prelude = buffer.trim();
      const blockEnd = readBlock(index);
      const body = css.slice(index + 1, blockEnd - 1);
      buffer = "";

      if (prelude.startsWith("@")) {
        if (PASSTHROUGH_AT_RULES.test(prelude)) {
          out += `${prelude}{${body}}`;
        } else if (NESTED_AT_RULES.test(prelude)) {
          out += `${prelude}{${scopeCss(body, scope)}}`;
        } else {
          out += `${prelude}{${body}}`;
        }
      } else if (prelude) {
        // `html, body { … }` collapses to the same wrapper twice — dedupe.
        const selectors = [
          ...new Set(
            splitSelectors(prelude)
              .map((s) => scopeSelector(s, scope))
              .filter(Boolean)
          ),
        ].join(",");
        // A source `body { padding-top: … }` clears that site's fixed header. This app
        // already offsets its own header (HeaderOffset), so carrying it over would
        // leave a blank band above the content.
        const isRootRule = splitSelectors(prelude).some((sel) => /^(html|body|:root)$/i.test(sel.trim()));
        const cleaned = isRootRule ? body.replace(/padding-top\s*:[^;}]*;?/gi, "") : body;
        out += `${selectors}{${cleaned}}`;
      } else {
        out += `{${body}}`;
      }

      index = blockEnd;
      continue;
    }

    buffer += char;
    index++;
  }

  return out + buffer;
}
