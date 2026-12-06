'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { getOpeningStatus } from '@/services/opening-hours';
import type { Bureau } from '@/types/content';
import styles from './BureauInfo.module.css';

export function BureauInfo({ bureau }: { bureau: Bureau }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const status = now ? getOpeningStatus(bureau.openingHours, now) : null;
  const todayIdx = now ? (now.getDay() + 6) % 7 : -1;

  const mapKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${bureau.lat},${bureau.lon}`;

  return (
    <div className={styles.grid}>
      <div className={styles.info}>
        <h2 className={styles.h2}>Coordonnées</h2>
        <address className={styles.address}>
          <strong>{bureau.name}</strong>
          <br />
          {bureau.address}
          {bureau.address2 ? (
            <>
              <br />
              {bureau.address2}
            </>
          ) : null}
          <br />
          {bureau.zipcode} {bureau.city}
          {bureau.country !== 'BE' ? ` (${bureau.country})` : ''}
        </address>
        {bureau.phone && (
          <p className={styles.phone}>
            <a href={`tel:${bureau.phoneE164 || bureau.phone.replace(/\s/g, '')}`}>
              <Icon name="phone" /> {bureau.phone}
            </a>
          </p>
        )}
        {status && (
          <p className={styles.status}>
            <span className={styles.dot} data-open={status.open} /> {status.text}
          </p>
        )}

        <h2 className={styles.h2}>Heures d&apos;ouverture</h2>
        <table className={styles.hours}>
          <tbody>
            {bureau.openingHours.map((d) => (
              <tr key={d.day} data-today={d.day === todayIdx}>
                <th scope="row">{d.label}</th>
                <td>{d.closed ? 'Fermé' : d.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.mapWrap}>
        {mapKey ? (
          <iframe
            title={`Carte — Comptoir de l'Or ${bureau.name}`}
            className={styles.map}
            loading="lazy"
            src={`https://www.google.com/maps/embed/v1/place?key=${mapKey}&q=${bureau.lat},${bureau.lon}&zoom=15`}
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={styles.mapFallback}>
            <Icon name="location" size={40} />
            <span>Voir sur Google Maps</span>
            <small>
              {bureau.lat.toFixed(4)}, {bureau.lon.toFixed(4)}
            </small>
          </a>
        )}
      </div>
    </div>
  );
}

export default BureauInfo;
