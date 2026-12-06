'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { newsletterSchema } from './schema';
import styles from './NewsletterForm.module.css';

type State = 'idle' | 'loading' | 'success' | 'error';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<State>('idle');
  const [message, setMessage] = useState('');
  // Champ piège anti-spam (honeypot) — MISSION §31
  const [company, setCompany] = useState('');

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (state === 'loading') return; // anti double-soumission
    // Validation client (déterministe, cohérente sur tous les navigateurs)
    const parsed = newsletterSchema.safeParse({ email, company });
    if (!parsed.success) {
      setState('error');
      setMessage(parsed.error.issues[0]?.message || 'Adresse e-mail invalide');
      return;
    }
    setState('loading');
    setMessage('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, company }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setState('success');
        setMessage('Merci de votre inscription !');
        setEmail('');
      } else {
        setState('error');
        setMessage(data.error || 'Une erreur est survenue. Veuillez réessayer.');
      }
    } catch {
      setState('error');
      setMessage('Impossible de vous inscrire pour le moment. Vérifiez votre connexion.');
    }
  }

  if (state === 'success') {
    return (
      <p className={styles.success} role="status">
        {message}
      </p>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate aria-label="Inscription à la newsletter">
      <div className={styles.field}>
        <label htmlFor="nl-email" className="visually-hidden">
          Votre adresse e-mail
        </label>
        <input
          id="nl-email"
          type="email"
          name="email"
          inputMode="email"
          autoComplete="email"
          placeholder="Votre adresse e-mail"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={state === 'error'}
          aria-describedby={state === 'error' ? 'nl-msg' : undefined}
          className={styles.input}
        />
        {/* honeypot (masqué) */}
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className={styles.hp}
          aria-hidden="true"
        />
        <Button type="submit" variant="cta" disabled={state === 'loading'}>
          {state === 'loading' ? 'Envoi…' : "S'inscrire"}
        </Button>
      </div>
      {state === 'error' && (
        <p id="nl-msg" className={styles.error} role="alert">
          {message}
        </p>
      )}
    </form>
  );
}

export default NewsletterForm;
