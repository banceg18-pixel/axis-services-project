'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { TextField, TextAreaField, SelectField } from '@/components/forms/Field';
import { contactSchema, contactTypes, type ContactInput } from './schema';
import styles from './ContactForm.module.css';

interface BureauOption {
  slug: string;
  name: string;
  country: string;
}

type Errors = Partial<Record<keyof ContactInput, string>>;

const empty: ContactInput = {
  type: 'general',
  location: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  message: '',
  company: '',
};

export function ContactForm({ bureaux }: { bureaux: BureauOption[] }) {
  const [values, setValues] = useState<ContactInput>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const [reference, setReference] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  function set<K extends keyof ContactInput>(key: K, val: ContactInput[K]) {
    setValues((v) => ({ ...v, [key]: val }));
  }

  function focusFirstError(errs: Errors) {
    const first = Object.keys(errs)[0];
    if (first && formRef.current) {
      const el = formRef.current.querySelector<HTMLElement>(`[name="${first}"]`);
      el?.focus();
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (state === 'loading') return;
    setServerError('');
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as keyof ContactInput;
        if (!errs[k]) errs[k] = issue.message;
      }
      setErrors(errs);
      focusFirstError(errs);
      return;
    }
    setErrors({});
    setState('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setReference(data.reference || '');
        setState('success');
      } else {
        setState('error');
        setServerError(data.error || 'Une erreur est survenue. Veuillez réessayer.');
      }
    } catch {
      setState('error');
      setServerError('Impossible d\'envoyer le message. Vérifiez votre connexion et réessayez.');
    }
  }

  if (state === 'success') {
    return (
      <div className={styles.success} role="status">
        <h2>Merci pour votre message&nbsp;!</h2>
        <p>
          Nous avons bien reçu votre demande et vous recontacterons rapidement.
          {reference && (
            <>
              {' '}
              Référence&nbsp;: <strong>{reference}</strong>.
            </>
          )}
        </p>
        <p className={styles.demoNote}>
          (Démonstration&nbsp;: aucun message réel n&apos;est envoyé. Voir la documentation.)
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} className={styles.form} onSubmit={onSubmit} noValidate>
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>Type de question</legend>
        {contactTypes.map((t) => (
          <label key={t.value} className={styles.radio}>
            <input
              type="radio"
              name="type"
              value={t.value}
              checked={values.type === t.value}
              onChange={() => set('type', t.value)}
            />
            <span>{t.label}</span>
          </label>
        ))}
      </fieldset>

      <SelectField
        id="location"
        name="location"
        label="Agence Comptoir de l'Or"
        required
        value={values.location}
        error={errors.location}
        onChange={(e) => set('location', e.target.value)}
      >
        <option value="">Choisissez une agence…</option>
        {bureaux.map((b) => (
          <option key={b.slug} value={b.slug}>
            {b.name} ({b.country})
          </option>
        ))}
      </SelectField>

      <div className={styles.row}>
        <TextField
          id="firstName"
          name="firstName"
          label="Prénom"
          required
          autoComplete="given-name"
          value={values.firstName}
          error={errors.firstName}
          onChange={(e) => set('firstName', e.target.value)}
        />
        <TextField
          id="lastName"
          name="lastName"
          label="Nom"
          required
          autoComplete="family-name"
          value={values.lastName}
          error={errors.lastName}
          onChange={(e) => set('lastName', e.target.value)}
        />
      </div>

      <div className={styles.row}>
        <TextField
          id="email"
          name="email"
          type="email"
          label="Adresse e-mail"
          required
          autoComplete="email"
          value={values.email}
          error={errors.email}
          onChange={(e) => set('email', e.target.value)}
        />
        <TextField
          id="phone"
          name="phone"
          type="tel"
          label="Téléphone"
          required
          autoComplete="tel"
          value={values.phone}
          error={errors.phone}
          onChange={(e) => set('phone', e.target.value)}
        />
      </div>

      <TextAreaField
        id="message"
        name="message"
        label="Votre message"
        required
        value={values.message}
        error={errors.message}
        onChange={(e) => set('message', e.target.value)}
      />

      {/* honeypot */}
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        value={values.company}
        onChange={(e) => set('company', e.target.value)}
        className={styles.hp}
        aria-hidden="true"
      />

      {serverError && (
        <p className={styles.serverError} role="alert">
          {serverError}
        </p>
      )}

      <Button type="submit" variant="primary" disabled={state === 'loading'}>
        {state === 'loading' ? 'Envoi en cours…' : 'Envoyer'}
      </Button>
    </form>
  );
}

export default ContactForm;
