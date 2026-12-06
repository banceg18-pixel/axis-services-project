'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import styles from './CookieBanner.module.css';

const KEY = 'cdo-cookie-consent';

interface Consent {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  ts: number;
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [details, setDetails] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [marketing, setMarketing] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  function save(consent: Consent) {
    try {
      localStorage.setItem(KEY, JSON.stringify(consent));
    } catch {
      /* stockage indisponible : on masque quand même la bannière pour cette session */
    }
    setVisible(false);
    // Les traceurs ne se chargent qu'après consentement (MISSION §23).
    window.dispatchEvent(new CustomEvent('cookie-consent', { detail: consent }));
  }

  if (!visible) return null;

  return (
    <div className={styles.wrap} role="dialog" aria-live="polite" aria-label="Consentement aux cookies">
      <div className={styles.inner}>
        <h2 className={styles.title}>Ce site Web utilise des cookies</h2>
        <p className={styles.text}>
          Notre site Web utilise des cookies pour améliorer l&apos;expérience utilisateur. En utilisant
          notre site Web, vous acceptez tous les cookies conformément à notre{' '}
          <Link href="/declaration-de-confidentialite/" className={styles.link}>
            Politique relative aux cookies
          </Link>
          .
        </p>
        <p className={styles.text}>
          Nous utilisons des cookies pour collecter des données dans le but de personnaliser et de
          mesurer l&apos;efficacité de nos publicités.{' '}
          <button className={styles.linkBtn} onClick={() => setDetails((v) => !v)}>
            En savoir plus
          </button>
        </p>

        {details && (
          <div className={styles.details}>
            <label className={styles.toggle}>
              <input type="checkbox" checked disabled />
              <span>Nécessaires (toujours actifs)</span>
            </label>
            <label className={styles.toggle}>
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
              <span>Statistiques</span>
            </label>
            <label className={styles.toggle}>
              <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
              <span>Marketing</span>
            </label>
          </div>
        )}

        <div className={styles.actions}>
          <Button
            variant="primary"
            block
            onClick={() => save({ necessary: true, analytics: true, marketing: true, ts: Date.now() })}
          >
            Accepter tout
          </Button>
          <Button
            variant="secondary"
            block
            onClick={() => save({ necessary: true, analytics: false, marketing: false, ts: Date.now() })}
          >
            Refuser tout
          </Button>
        </div>
        {details && (
          <button
            className={styles.saveDetails}
            onClick={() => save({ necessary: true, analytics, marketing, ts: Date.now() })}
          >
            Enregistrer mes choix
          </button>
        )}
        {!details && (
          <button className={styles.linkBtn} onClick={() => setDetails(true)}>
            <span aria-hidden="true">⚙ </span>Afficher les détails
          </button>
        )}
      </div>
    </div>
  );
}

export default CookieBanner;
