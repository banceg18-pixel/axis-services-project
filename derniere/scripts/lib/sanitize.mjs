/**
 * Assainit le HTML extrait de la source (liste blanche de balises/attributs),
 * localise les liens internes et les images. MISSION §34.6, §11, §21.
 * Retourne { html, imageSources } où imageSources = { localPath: sourceUrl }.
 */
import { localPathFor, isSourceAsset } from './asset-path.mjs';

const SOURCE_HOSTS = /(^|\.)comptoirdelor\.be$/i;

const ALLOWED = new Set([
  'P', 'H2', 'H3', 'H4', 'H5', 'UL', 'OL', 'LI', 'A', 'STRONG', 'EM', 'B', 'I', 'BR',
  'BLOCKQUOTE', 'FIGURE', 'FIGCAPTION', 'IMG', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD',
  'H2', 'H3', 'SPAN', 'HR',
]);

function localizeHref(href) {
  if (!href) return href;
  try {
    const u = new URL(href, 'https://www.comptoirdelor.be');
    if (SOURCE_HOSTS.test(u.hostname)) {
      // /actualités/ -> /actualites/ (route locale sans accent)
      let p = u.pathname.replace(/\/actualit%C3%A9s\//i, '/actualites/').replace(/\/actualités\//i, '/actualites/');
      return p + u.search + u.hash;
    }
  } catch {}
  return href;
}

export function sanitizeHtml(node, doc, imageSources) {
  const out = doc.createElement('div');
  for (const child of [...node.childNodes]) cleanInto(child, out, doc, imageSources);
  return out.innerHTML.replace(/\s+/g, ' ').replace(/>\s+</g, '> <').trim();
}

function cleanInto(node, parent, doc, imageSources) {
  if (node.nodeType === 3) {
    parent.appendChild(doc.createTextNode(node.textContent));
    return;
  }
  if (node.nodeType !== 1) return;
  const tag = node.tagName;
  if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NAV' || tag === 'FORM' || tag === 'BUTTON') return;
  if (tag === 'IMG') {
    const src = node.getAttribute('src') || node.getAttribute('data-src') || '';
    if (!src) return;
    const el = doc.createElement('img');
    if (isSourceAsset(src)) {
      const lp = localPathFor(src);
      if (lp) {
        el.setAttribute('src', lp);
        imageSources[lp] = new URL(src, 'https://www.comptoirdelor.be').href;
      }
    } else if (/^https?:/i.test(src)) {
      return; // image externe non-source : on l'ignore dans le corps (évite dépendance distante)
    } else {
      el.setAttribute('src', src);
    }
    const alt = node.getAttribute('alt');
    el.setAttribute('alt', alt || '');
    el.setAttribute('loading', 'lazy');
    parent.appendChild(el);
    return;
  }
  if (ALLOWED.has(tag)) {
    const el = doc.createElement(tag.toLowerCase());
    if (tag === 'A') {
      const href = localizeHref(node.getAttribute('href'));
      if (href) el.setAttribute('href', href);
      if (/^https?:/i.test(href || '')) {
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
      }
    }
    for (const c of [...node.childNodes]) cleanInto(c, el, doc, imageSources);
    if ((tag === 'P' || tag === 'LI' || tag === 'SPAN') && !el.textContent.trim() && !el.querySelector('img')) return;
    parent.appendChild(el);
  } else {
    for (const c of [...node.childNodes]) cleanInto(c, parent, doc, imageSources);
  }
}

export { localizeHref };
