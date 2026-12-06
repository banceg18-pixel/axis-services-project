'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { TextField, TextAreaField, SelectField } from '@/components/forms/Field';
import { getNextOpenDates, getSlotsForDate } from '@/services/appointment-slots';
import {
  appointmentServices,
  salutations,
  appointmentStep1Schema,
  appointmentStep2Schema,
  type AppointmentInput,
} from './schema';
import type { Bureau } from '@/types/content';
import styles from './AppointmentWizard.module.css';

type Step = 'service' | 'details' | 'done';
type Values = Partial<AppointmentInput>;
type Errors = Partial<Record<keyof AppointmentInput, string>>;

const STORAGE = 'cdo-appointment';
const STEPS: { id: Step; label: string }[] = [
  { id: 'service', label: 'Rendez-vous' },
  { id: 'details', label: 'Coordonnées' },
  { id: 'done', label: 'Merci' },
];

function formatDateLabel(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function AppointmentWizard({ bureaux }: { bureaux: Bureau[] }) {
  const params = useSearchParams();
  const [step, setStep] = useState<Step>('service');
  const [values, setValues] = useState<Values>({ salutation: 'monsieur' });
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const [reference, setReference] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restaurer depuis sessionStorage + préremplir le bureau depuis l'URL
  useEffect(() => {
    let restored: Values = {};
    try {
      const raw = sessionStorage.getItem(STORAGE);
      if (raw) restored = JSON.parse(raw);
    } catch {}
    const bureauParam = params.get('bureau');
    if (bureauParam && bureaux.some((b) => b.slug === bureauParam)) restored.bureau = bureauParam;
    setValues((v) => ({ ...v, ...restored }));
    setHydrated(true);
  }, [params, bureaux]);

  // Persister
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(STORAGE, JSON.stringify(values));
    } catch {}
  }, [values, hydrated]);

  // Garde : ne pas rester sur "details" si l'étape 1 est invalide (MISSION §32.3)
  useEffect(() => {
    if (step === 'details' && !appointmentStep1Schema.safeParse(values).success) {
      setStep('service');
    }
  }, [step, values]);

  const selectedBureau = useMemo(
    () => bureaux.find((b) => b.slug === values.bureau) || null,
    [bureaux, values.bureau],
  );
  const dates = useMemo(
    () => (selectedBureau ? getNextOpenDates(selectedBureau.openingHours, 14) : []),
    [selectedBureau],
  );
  const slots = useMemo(
    () =>
      selectedBureau && values.date
        ? getSlotsForDate(selectedBureau.openingHours, values.date)
        : [],
    [selectedBureau, values.date],
  );

  function set<K extends keyof AppointmentInput>(key: K, val: AppointmentInput[K]) {
    setValues((v) => {
      const next = { ...v, [key]: val };
      if (key === 'bureau') {
        next.date = '';
        next.time = '';
      }
      if (key === 'date') next.time = '';
      return next;
    });
  }

  function focusFirstError(errs: Errors) {
    const first = Object.keys(errs)[0];
    if (first && formRef.current) {
      formRef.current.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  }

  function goNext() {
    const parsed = appointmentStep1Schema.safeParse(values);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const i of parsed.error.issues) {
        const k = i.path[0] as keyof AppointmentInput;
        if (!errs[k]) errs[k] = i.message;
      }
      setErrors(errs);
      focusFirstError(errs);
      return;
    }
    setErrors({});
    setStep('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === 'loading') return;
    const parsed = appointmentStep2Schema.safeParse(values);
    if (!parsed.success) {
      const errs: Errors = {};
      for (const i of parsed.error.issues) {
        const k = i.path[0] as keyof AppointmentInput;
        if (!errs[k]) errs[k] = i.message;
      }
      setErrors(errs);
      focusFirstError(errs);
      return;
    }
    setErrors({});
    setState('loading');
    setServerError('');
    try {
      const res = await fetch('/api/appointment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setReference(data.reference || '');
        setStep('done');
        try {
          sessionStorage.removeItem(STORAGE);
        } catch {}
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setState('error');
        setServerError(data.error || 'Une erreur est survenue. Veuillez réessayer.');
      }
    } catch {
      setState('error');
      setServerError('Impossible d\'enregistrer le rendez-vous. Vérifiez votre connexion.');
    }
  }

  const activeIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <div className={styles.wizard}>
      <ol className={styles.steps} aria-label="Étapes">
        {STEPS.map((s, i) => (
          <li key={s.id} data-active={i === activeIndex} data-done={i < activeIndex}>
            <span className={styles.stepNum}>{i + 1}</span>
            {s.label}
          </li>
        ))}
      </ol>

      {step === 'service' && (
        <div className={styles.panel}>
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Comment pouvons-nous vous aider ?</legend>
            {appointmentServices.map((s) => (
              <label key={s.value} className={styles.radio}>
                <input
                  type="radio"
                  name="service"
                  value={s.value}
                  checked={values.service === s.value}
                  onChange={() => set('service', s.value)}
                />
                <span>{s.label}</span>
              </label>
            ))}
            {errors.service && (
              <p className={styles.err} role="alert">
                {errors.service}
              </p>
            )}
          </fieldset>

          <h3 className={styles.subhead}>Heure et lieu</h3>
          <div className={styles.grid3}>
            <SelectField
              id="bureau"
              name="bureau"
              label="Bureau"
              required
              value={values.bureau || ''}
              error={errors.bureau}
              onChange={(e) => set('bureau', e.target.value)}
            >
              <option value="">Choisissez un bureau…</option>
              {bureaux.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name} ({b.country})
                </option>
              ))}
            </SelectField>

            <SelectField
              id="date"
              name="date"
              label="Date"
              required
              disabled={!selectedBureau}
              value={values.date || ''}
              error={errors.date}
              onChange={(e) => set('date', e.target.value)}
            >
              <option value="">{selectedBureau ? 'Choisissez une date…' : 'Sélectionnez un bureau'}</option>
              {dates.map((d) => (
                <option key={d} value={d}>
                  {formatDateLabel(d)}
                </option>
              ))}
            </SelectField>

            <SelectField
              id="time"
              name="time"
              label="Créneau"
              required
              disabled={!values.date}
              value={values.time || ''}
              error={errors.time}
              onChange={(e) => set('time', e.target.value)}
            >
              <option value="">{values.date ? 'Choisissez un créneau…' : 'Sélectionnez une date'}</option>
              {slots.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </SelectField>
          </div>

          <div className={styles.actions}>
            <Button type="button" variant="primary" onClick={goNext} icon="chevron-right" iconRight>
              Continuer
            </Button>
          </div>
        </div>
      )}

      {step === 'details' && (
        <form ref={formRef} className={styles.panel} onSubmit={submit} noValidate>
          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Salutation</legend>
            <div className={styles.radioRow}>
              {salutations.map((s) => (
                <label key={s.value} className={styles.radio}>
                  <input
                    type="radio"
                    name="salutation"
                    value={s.value}
                    checked={values.salutation === s.value}
                    onChange={() => set('salutation', s.value)}
                  />
                  <span>{s.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={styles.grid2}>
            <TextField
              id="firstName"
              name="firstName"
              label="Prénom"
              required
              autoComplete="given-name"
              value={values.firstName || ''}
              error={errors.firstName}
              onChange={(e) => set('firstName', e.target.value)}
            />
            <TextField
              id="lastName"
              name="lastName"
              label="Nom"
              required
              autoComplete="family-name"
              value={values.lastName || ''}
              error={errors.lastName}
              onChange={(e) => set('lastName', e.target.value)}
            />
            <TextField
              id="email"
              name="email"
              type="email"
              label="Adresse e-mail"
              required
              autoComplete="email"
              value={values.email || ''}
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
              value={values.phone || ''}
              error={errors.phone}
              onChange={(e) => set('phone', e.target.value)}
            />
          </div>
          <TextAreaField
            id="message"
            name="message"
            label="Message (facultatif)"
            value={values.message || ''}
            error={errors.message}
            onChange={(e) => set('message', e.target.value)}
          />

          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={values.company || ''}
            onChange={(e) => set('company', e.target.value)}
            className={styles.hp}
            aria-hidden="true"
          />

          {serverError && (
            <p className={styles.err} role="alert">
              {serverError}
            </p>
          )}

          <div className={styles.actions}>
            <Button type="button" variant="ghost" onClick={() => setStep('service')} icon="chevron-left">
              Retour
            </Button>
            <Button type="submit" variant="primary" disabled={state === 'loading'}>
              {state === 'loading' ? 'Envoi…' : 'Confirmer le rendez-vous'}
            </Button>
          </div>
        </form>
      )}

      {step === 'done' && (
        <div className={styles.panel} role="status">
          <div className={styles.successIcon} aria-hidden="true">
            <span className="gico-check-filled" />
          </div>
          <h2 className={styles.successTitle}>Votre rendez-vous est confirmé&nbsp;!</h2>
          <p>
            Merci {values.firstName}. Votre demande de rendez-vous
            {selectedBureau ? ` au bureau de ${selectedBureau.name}` : ''}
            {values.date ? ` le ${formatDateLabel(values.date)}` : ''}
            {values.time ? ` à ${values.time}` : ''} a bien été enregistrée.
          </p>
          {reference && (
            <p>
              Référence&nbsp;: <strong>{reference}</strong>
            </p>
          )}
          <p className={styles.demoNote}>
            (Démonstration&nbsp;: aucun rendez-vous réel n&apos;est pris et aucune donnée n&apos;est
            envoyée à un tiers. Voir la documentation.)
          </p>
          <div className={styles.actions}>
            <Button href="/" variant="primary">
              Retour à l&apos;accueil
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AppointmentWizard;
