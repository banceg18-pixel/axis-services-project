"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SvcField, invalidProps, useFocusFirstError, useRevealOnSuccess } from "./SvcField";
import { useFormPost } from "./useFormPost";

interface Slot {
  time: string;
  available: boolean;
}

interface DayInfo {
  open: boolean;
  free: number;
}

const PURPOSES = [
  { value: "vendre", label: "Vendre de l'or, de l'argent ou des bijoux" },
  { value: "acheter", label: "Acheter de l'or ou de l'argent" },
  { value: "estimation", label: "Estimation gratuite" },
  { value: "expertise", label: "Expertise (montre, diamant, collection)" },
  { value: "autre", label: "Autre" },
];

const WEEKDAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

/** Length of a slot: the calendar steps every 30 minutes (server/locations.ts). */
const SLOT_MINUTES = 30;

const pad = (value: number) => String(value).padStart(2, "0");
const toKey = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const monthKey = (y: number, m: number) => `${y}-${pad(m + 1)}`;

function todayKey(): string {
  const now = new Date();
  return toKey(now.getFullYear(), now.getMonth(), now.getDate());
}

function longDate(key: string): string {
  const text = new Date(`${key}T12:00:00`).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** A one-event .ics file, so the visitor can add the booking to any calendar. */
function icsHref(reference: string, date: string, time: string, title: string): string {
  const start = `${date.replace(/-/g, "")}T${time.replace(":", "")}00`;
  const [h, m] = time.split(":").map(Number);
  const endMinutes = h * 60 + m + SLOT_MINUTES;
  const end = `${date.replace(/-/g, "")}T${pad(Math.floor(endMinutes / 60))}${pad(endMinutes % 60)}00`;
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Rendez-vous//FR",
    "BEGIN:VEVENT",
    `UID:${reference}@rendez-vous`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:Référence ${reference}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}

const CHECK = (
  <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
    <path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function AppointmentScheduler({ venueName }: { venueName: string }) {
  const { state, submit } = useFormPost<{
    appointment: { reference: string; date: string; time: string };
  }>("/api/appointments/");
  const form = useRef<HTMLFormElement>(null);
  useFocusFirstError(form, state.errors);
  const done = useRef<HTMLDivElement>(null);
  useRevealOnSuccess(done, state.status);
  const errors: Record<string, string | undefined> = state.errors;

  const today = useMemo(todayKey, []);
  const [view, setView] = useState(() => {
    const now = new Date();
    return { y: now.getFullYear(), m: now.getMonth() };
  });
  const [days, setDays] = useState<Record<string, DayInfo>>({});
  const [lastBookable, setLastBookable] = useState<string | null>(null);
  const [loadingMonth, setLoadingMonth] = useState(true);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [time, setTime] = useState<string | null>(null);

  // Availability of the month shown in the calendar.
  useEffect(() => {
    let cancelled = false;
    setLoadingMonth(true);
    fetch(`/api/appointments/?month=${monthKey(view.y, view.m)}`)
      .then((r) => r.json())
      .then((payload) => {
        if (cancelled) return;
        setDays(payload.days ?? {});
        setLastBookable(payload.lastBookableDay ?? null);
      })
      .catch(() => !cancelled && setDays({}))
      .finally(() => !cancelled && setLoadingMonth(false));
    return () => {
      cancelled = true;
    };
  }, [view]);

  // Pre-select the first day that still has a free slot. When the current
  // month has none left (its last days), open on the next month instead.
  const advanced = useRef(false);
  useEffect(() => {
    if (selectedDay || loadingMonth) return;
    const first = Object.keys(days)
      .sort()
      .find((key) => key >= today && days[key].free > 0);
    if (first) {
      setSelectedDay(first);
      return;
    }
    const shown = monthKey(view.y, view.m);
    if (!advanced.current && shown === today.slice(0, 7) && lastBookable && shown < lastBookable.slice(0, 7)) {
      advanced.current = true;
      setView(({ y, m }) => (m === 11 ? { y: y + 1, m: 0 } : { y, m: m + 1 }));
    }
  }, [days, loadingMonth, selectedDay, today, view, lastBookable]);

  // Slots of the selected day.
  useEffect(() => {
    if (!selectedDay) return;
    let cancelled = false;
    setLoadingSlots(true);
    setTime(null);
    fetch(`/api/appointments/?date=${selectedDay}`)
      .then((r) => r.json())
      .then((payload) => !cancelled && setSlots(Array.isArray(payload.slots) ? payload.slots : []))
      .catch(() => !cancelled && setSlots([]))
      .finally(() => !cancelled && setLoadingSlots(false));
    return () => {
      cancelled = true;
    };
  }, [selectedDay]);

  const monthLabel = new Date(view.y, view.m, 1).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });

  const cells = useMemo(() => {
    const firstWeekday = (new Date(view.y, view.m, 1).getDay() + 6) % 7; // Monday first
    const count = new Date(view.y, view.m + 1, 0).getDate();
    return [
      ...Array.from({ length: firstWeekday }, () => null),
      ...Array.from({ length: count }, (_, i) => toKey(view.y, view.m, i + 1)),
    ];
  }, [view]);

  const isCurrentMonth = monthKey(view.y, view.m) === today.slice(0, 7);
  const isLastMonth = lastBookable ? monthKey(view.y, view.m) >= lastBookable.slice(0, 7) : false;
  const shift = (delta: number) => {
    const next = new Date(view.y, view.m + delta, 1);
    setView({ y: next.getFullYear(), m: next.getMonth() });
  };

  if (state.status === "success" && state.data) {
    const { appointment } = state.data;
    return (
      <div ref={done} className="svc-card svc-success svc-success--booking" role="status">
        <span className="svc-success__icon">{CHECK}</span>
        <h2 className="svc-success__title">Votre rendez-vous est confirmé</h2>
        <dl className="svc-booking-facts">
          <div>
            <dt>Date</dt>
            <dd>{longDate(appointment.date)}</dd>
          </div>
          <div>
            <dt>Heure</dt>
            <dd>{appointment.time}</dd>
          </div>
          <div>
            <dt>Lieu</dt>
            <dd>{venueName}, en boutique</dd>
          </div>
          <div>
            <dt>Référence</dt>
            <dd>{appointment.reference}</dd>
          </div>
        </dl>
        <div className="svc-success__actions">
          <a
            className="svc-btn svc-btn--primary"
            download={`rendez-vous-${appointment.reference}.ics`}
            href={icsHref(appointment.reference, appointment.date, appointment.time, `Rendez-vous ${venueName}`)}
          >
            Ajouter à mon agenda
          </a>
          <Link className="svc-btn svc-btn--ghost" href="/">
            Retour à l&rsquo;accueil
          </Link>
        </div>
        <p className="svc-success__note">
          Un empêchement ? <Link href="/contact/">Contactez-nous</Link> en indiquant votre référence.
        </p>
      </div>
    );
  }

  const chosen = Boolean(selectedDay && time);

  return (
    <div className="svc-booking">
      <div className="svc-booking__steps">
        <section className="svc-card svc-step" aria-labelledby="rdv-step-1">
          <h2 className="svc-step__title" id="rdv-step-1">
            <span className="svc-step__num" aria-hidden="true">1</span>
            Choisissez une date et un horaire
          </h2>

          <div className="svc-scheduler">
            <div className="svc-calendar" aria-busy={loadingMonth}>
              <div className="svc-calendar__month">
                <button
                  type="button"
                  className="svc-calendar__nav"
                  onClick={() => shift(-1)}
                  disabled={isCurrentMonth}
                  aria-label="Mois précédent"
                >
                  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                    <path d="M10 3.5 5.5 8l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <strong aria-live="polite">{monthLabel}</strong>
                <button
                  type="button"
                  className="svc-calendar__nav"
                  onClick={() => shift(1)}
                  disabled={isLastMonth}
                  aria-label="Mois suivant"
                >
                  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
                    <path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              <div className="svc-calendar__grid" role="grid" aria-label={monthLabel}>
                {WEEKDAYS.map((weekday) => (
                  <span key={weekday} className="svc-calendar__weekday" role="columnheader">
                    {weekday}
                  </span>
                ))}
                {cells.map((key, index) => {
                  if (!key) return <span key={`blank-${index}`} />;
                  const info = days[key];
                  const selectable = key >= today && Boolean(info?.open) && info.free > 0;
                  return (
                    <button
                      key={key}
                      type="button"
                      className="svc-calendar__day"
                      data-today={key === today || undefined}
                      data-selected={key === selectedDay || undefined}
                      disabled={!selectable}
                      aria-pressed={key === selectedDay}
                      aria-label={longDate(key)}
                      onClick={() => setSelectedDay(key)}
                    >
                      {Number(key.slice(8))}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="svc-slots">
              <h3 className="svc-slots__title">
                {selectedDay ? longDate(selectedDay) : loadingMonth ? "Recherche des disponibilités…" : "Choisissez une date"}
              </h3>
              {loadingSlots || (loadingMonth && !selectedDay) ? (
                <div className="svc-slots__grid" aria-busy="true" aria-label="Chargement des horaires">
                  {Array.from({ length: 8 }, (_, i) => (
                    <span key={i} className="svc-slots__skeleton" />
                  ))}
                </div>
              ) : !selectedDay ? (
                <p className="svc-slots__hint">
                  {Object.entries(days).some(([key, info]) => key >= today && info.free > 0)
                    ? "Sélectionnez un jour dans le calendrier."
                    : "Plus aucun horaire libre ce mois-ci : passez au mois suivant."}
                </p>
              ) : slots.length === 0 ? (
                <p className="svc-slots__hint">Aucun horaire ce jour-là : choisissez une autre date.</p>
              ) : (
                <div className="svc-slots__grid">
                  {slots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      className="svc-slots__time"
                      data-selected={slot.time === time || undefined}
                      disabled={!slot.available}
                      aria-pressed={slot.time === time}
                      aria-label={slot.available ? `${slot.time}` : `${slot.time}, déjà réservé`}
                      onClick={() => setTime(slot.time)}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="svc-card svc-step" aria-labelledby="rdv-step-2">
          <h2 className="svc-step__title" id="rdv-step-2">
            <span className="svc-step__num" aria-hidden="true">2</span>
            Vos coordonnées
          </h2>
          <form
            id="rdv-form"
            ref={form}
            className="svc-form"
            method="post"
            onSubmit={(event) => submit(event, { date: selectedDay, time })}
            noValidate
          >
            {/* Honeypot: invisible to people, filled by bots (see server/http.ts). */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden />
            <div className="svc-form__grid">
              <SvcField id="rdv-purpose" label="Objet du rendez-vous" wide>
                <select id="rdv-purpose" name="purpose" defaultValue="estimation">
                  {PURPOSES.map((purpose) => (
                    <option key={purpose.value} value={purpose.value}>
                      {purpose.label}
                    </option>
                  ))}
                </select>
              </SvcField>
              <SvcField id="rdv-firstName" label="Prénom" error={errors.firstName}>
                <input id="rdv-firstName" name="firstName" autoComplete="given-name" {...invalidProps("rdv-firstName", errors.firstName)} />
              </SvcField>
              <SvcField id="rdv-lastName" label="Nom" error={errors.lastName}>
                <input id="rdv-lastName" name="lastName" autoComplete="family-name" {...invalidProps("rdv-lastName", errors.lastName)} />
              </SvcField>
              <SvcField id="rdv-email" label="Adresse e-mail" error={errors.email}>
                <input id="rdv-email" name="email" type="email" inputMode="email" autoComplete="email" {...invalidProps("rdv-email", errors.email)} />
              </SvcField>
              <SvcField id="rdv-phone" label="Téléphone" optional error={errors.phone}>
                <input id="rdv-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" {...invalidProps("rdv-phone", errors.phone)} />
              </SvcField>
              <SvcField id="rdv-notes" label="Précisions" optional wide error={errors.notes}>
                <textarea
                  id="rdv-notes"
                  name="notes"
                  rows={4}
                  placeholder="Les objets que vous souhaitez nous montrer, une question particulière…"
                  {...invalidProps("rdv-notes", errors.notes)}
                />
              </SvcField>
            </div>
          </form>
        </section>
      </div>

      <aside className="svc-card svc-booking__summary" aria-labelledby="rdv-summary-title">
        <h2 className="svc-booking__summary-title" id="rdv-summary-title">
          Votre rendez-vous
        </h2>
        <dl className="svc-booking-facts">
          <div>
            <dt>Date</dt>
            <dd>{selectedDay ? longDate(selectedDay) : <span className="svc-booking-facts__empty">À choisir</span>}</dd>
          </div>
          <div>
            <dt>Heure</dt>
            <dd>{time ?? <span className="svc-booking-facts__empty">À choisir</span>}</dd>
          </div>
          <div>
            <dt>Durée</dt>
            <dd>{SLOT_MINUTES} minutes</dd>
          </div>
          <div>
            <dt>Lieu</dt>
            <dd>{venueName}, en boutique</dd>
          </div>
        </dl>

        {errors.date || errors.time ? (
          <p className="svc-alert" role="alert">
            {errors.date ?? errors.time}
          </p>
        ) : state.status === "error" && state.message ? (
          <p className="svc-alert" role="alert">
            {state.message}
          </p>
        ) : null}

        <button
          className="svc-btn svc-btn--primary svc-btn--block"
          type="submit"
          form="rdv-form"
          disabled={state.status === "loading" || !chosen}
        >
          {state.status === "loading" ? (
            <>
              <span className="svc-spinner" aria-hidden="true" />
              Réservation…
            </>
          ) : (
            "Confirmer le rendez-vous"
          )}
        </button>
        {!chosen ? <p className="svc-booking__hint">Choisissez une date et un horaire pour confirmer.</p> : null}

        <ul className="svc-ticks">
          <li>Estimation gratuite et sans engagement</li>
          <li>Confirmation immédiate à l&rsquo;écran</li>
          <li>Ajout à votre agenda en un clic</li>
        </ul>
      </aside>
    </div>
  );
}
