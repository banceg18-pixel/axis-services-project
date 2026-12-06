'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { getOpeningStatus } from '@/services/opening-hours';
import type { Bureau } from '@/types/content';
import styles from './LocationFinder.module.css';

export function LocationFinder({
  bureaux,
  limit,
  showSearch = true,
  heading,
}: {
  bureaux: Bureau[];
  limit?: number;
  showSearch?: boolean;
  heading?: string;
}) {
  const [query, setQuery] = useState('');
  // Statut d'ouverture calculé après montage (heure client) → pas de mismatch d'hydratation.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = bureaux;
    if (q) {
      list = bureaux.filter((b) =>
        [b.name, b.city, b.zipcode, b.province, b.address]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(q)),
      );
    }
    return limit ? list.slice(0, limit) : list;
  }, [bureaux, query, limit]);

  return (
    <div className={styles.finder}>
      {heading && <h2 className={styles.heading}>{heading}</h2>}

      {showSearch && (
        <div className={styles.searchRow}>
          <label htmlFor="lf-search" className="visually-hidden">
            Rechercher un bureau (ville, code postal)
          </label>
          <div className={styles.searchWrap}>
            <Icon name="search" className={styles.searchIcon} />
            <input
              id="lf-search"
              type="search"
              placeholder="Entrez votre ville ou code postal"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className={styles.search}
            />
          </div>
          <p className={styles.count}>
            {filtered.length} bureau{filtered.length > 1 ? 'x' : ''}
          </p>
        </div>
      )}

      <ul className={styles.list}>
        {filtered.map((b) => {
          const status = now ? getOpeningStatus(b.openingHours, now) : null;
          return (
            <li key={b.id} className={styles.card}>
              <div className={styles.cardMain}>
                <h3 className={styles.name}>
                  <Link href={`/bureaux/${b.slug}/`}>{b.name}</Link>
                </h3>
                <p className={styles.address}>
                  {b.address}
                  {b.address2 ? `, ${b.address2}` : ''}
                  <br />
                  {b.zipcode} {b.city}
                </p>
                {status && (
                  <p className={styles.status} data-open={status.open}>
                    <span className={styles.dot} data-open={status.open} /> {status.text}
                  </p>
                )}
              </div>
              <div className={styles.cardActions}>
                {b.phone && (
                  <a href={`tel:${b.phoneE164 || b.phone.replace(/\s/g, '')}`} className={styles.phone}>
                    <Icon name="phone" /> {b.phone}
                  </a>
                )}
                <Link href={`/planifiez-votre-rendez-vous/?bureau=${b.slug}`} className={styles.rdv}>
                  <Icon name="calendar" /> Prendre un rendez-vous
                </Link>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lon}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.route}
                >
                  <Icon name="gps" /> Itinéraire
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      {filtered.length === 0 && (
        <p className={styles.empty}>Aucun bureau ne correspond à votre recherche.</p>
      )}
    </div>
  );
}

export default LocationFinder;
