import { clsx } from 'clsx';
import styles from './RichText.module.css';

/**
 * Rend du HTML DÉJÀ ASSAINI (liste blanche appliquée à l'extraction — MISSION §34.6).
 * Ne jamais passer ici du HTML non assaini provenant d'une source non fiable.
 */
export function RichText({ html, className }: { html: string; className?: string }) {
  return (
    <div
      className={clsx(styles.prose, className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default RichText;
