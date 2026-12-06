import 'server-only';
import type { ContentSource } from './source';
import { LocalContentSource } from './local';

let instance: ContentSource | null = null;

/**
 * Sélection de la source de contenu par variable d'environnement (MISSION §34.4).
 * `local` (défaut) · `wp-rest` · `wpgraphql` (implémentations à brancher).
 */
export function getContentSource(): ContentSource {
  if (instance) return instance;
  const source = process.env.CONTENT_SOURCE || 'local';
  switch (source) {
    case 'wp-rest':
    case 'wpgraphql':
      // Implémentations WordPress à activer (voir docs/wordpress-mapping.md).
      // Repli propre sur le local tant qu'elles ne sont pas configurées.
      instance = new LocalContentSource();
      break;
    case 'local':
    default:
      instance = new LocalContentSource();
  }
  return instance;
}

export type { ContentSource };
