/**
 * Mappe une URL d'asset de la source vers un chemin LOCAL déterministe sous
 * /media/. Utilisé par build-*.mjs et assets:sync pour que le contenu ne
 * référence QUE des chemins locaux (MISSION §9, §11, §26).
 */
export function localPathFor(rawUrl) {
  let u;
  try {
    u = new URL(rawUrl, 'https://www.comptoirdelor.be');
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase();
  let p = decodeURIComponent(u.pathname).replace(/^\/+/, '');

  if (/comptoirdelor\.be$/.test(host)) {
    p = p.replace(/^wp-content\/uploads\//, 'uploads/');
    p = p.replace(/^wp-content\/themes\/[^/]+\/[^/]+\/[^/]+\//, 'theme/');
    p = p.replace(/^wp-content\//, 'wp/');
    return '/media/' + p;
  }
  if (/goudwisselkantoor\.nl$/.test(host) || /goudwisselkantoor\.be$/.test(host)) {
    return '/media/gwk/' + p;
  }
  // Autres hôtes (rare) : conservés sous /media/ext/<host>/
  return '/media/ext/' + host + '/' + p;
}

/** Vrai si l'URL pointe vers un domaine source à localiser. */
export function isSourceAsset(rawUrl) {
  try {
    const h = new URL(rawUrl, 'https://www.comptoirdelor.be').hostname.toLowerCase();
    return /comptoirdelor\.be$/.test(h) || /goudwisselkantoor\.(nl|be)$/.test(h) || /goldwechselhaus\.de$/.test(h);
  } catch {
    return false;
  }
}
