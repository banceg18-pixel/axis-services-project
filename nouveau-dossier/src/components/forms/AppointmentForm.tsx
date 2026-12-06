"use client";

import { useEffect, useState } from "react";
import { useFormPost } from "./useFormPost";

export interface AppointmentLocation {
  id: string;
  title: string;
  city: string;
  zipcode: string;
}

interface Slot {
  time: string;
  available: boolean;
}

const PURPOSES = [
  { value: "vendre", label: "Vendre de l'or, de l'argent ou des bijoux" },
  { value: "acheter", label: "Acheter de l'or ou de l'argent" },
  { value: "estimation", label: "Estimation gratuite" },
  { value: "expertise", label: "Expertise (montre, diamant, collection)" },
  { value: "autre", label: "Autre" },
];

function defaultDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

export default function AppointmentForm({
  locations,
}: {
  locations: AppointmentLocation[];
}) {
  const { state, submit } = useFormPost<{
    appointment: { reference: string; date: string; time: string; locationTitle: string };
  }>("/api/appointments");

  const [locationId, setLocationId] = useState(locations[0]?.id ?? "");
  const [date, setDate] = useState(defaultDate);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [closed, setClosed] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    if (!locationId || !date) return;
    let cancelled = false;
    setLoadingSlots(true);
    fetch(`/api/appointments/?location=${encodeURIComponent(locationId)}&date=${date}`)
      .then((response) => response.json())
      .then((payload) => {
        if (cancelled) return;
        setSlots(Array.isArray(payload.slots) ? payload.slots : []);
        setClosed(Boolean(payload.closed));
      })
      .catch(() => {
        if (!cancelled) {
          setSlots([]);
          setClosed(false);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [locationId, date]);

  if (state.status === "success" && state.data) {
    const { appointment } = state.data;
    return (
      <section className="glb-formulier padding formulier">
        <div className="container">
          <div className="shop-note">
            <p>
              <strong>Votre rendez-vous est confirmé.</strong>
            </p>
            <p>
              {appointment.locationTitle} — {appointment.date} à {appointment.time}
              <br />
              Référence : <strong>{appointment.reference}</strong>
            </p>
          </div>
        </div>
      </section>
    );
  }

  const availableSlots = slots.filter((slot) => slot.available);

  return (
    <section className="glb-formulier padding formulier">
      <div className="container">
        <h2>Planifiez votre rendez-vous</h2>
        <form className="shop-form" onSubmit={(event) => submit(event, { locationId, date })} noValidate>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" hidden />

          <div className="shop-row">
            <div className="shop-field" data-invalid={Boolean(state.errors.locationId)}>
              <label htmlFor="rdv-location">Bureau</label>
              <select
                id="rdv-location"
                value={locationId}
                onChange={(event) => setLocationId(event.target.value)}
                required
              >
                {locations.map((location) => (
                  <option key={location.id} value={location.id}>
                    {location.title} — {location.zipcode} {location.city}
                  </option>
                ))}
              </select>
              {state.errors.locationId ? <small>{state.errors.locationId}</small> : null}
            </div>

            <div className="shop-field" data-invalid={Boolean(state.errors.date)}>
              <label htmlFor="rdv-date">Date</label>
              <input
                id="rdv-date"
                type="date"
                value={date}
                min={defaultDate()}
                onChange={(event) => setDate(event.target.value)}
                required
              />
              {state.errors.date ? <small>{state.errors.date}</small> : null}
            </div>

            <div className="shop-field" data-invalid={Boolean(state.errors.time)}>
              <label htmlFor="rdv-time">Heure</label>
              <select id="rdv-time" name="time" required disabled={availableSlots.length === 0}>
                {loadingSlots ? (
                  <option value="">Chargement…</option>
                ) : closed ? (
                  <option value="">Bureau fermé ce jour-là</option>
                ) : availableSlots.length === 0 ? (
                  <option value="">Aucun créneau disponible</option>
                ) : (
                  availableSlots.map((slot) => (
                    <option key={slot.time} value={slot.time}>
                      {slot.time}
                    </option>
                  ))
                )}
              </select>
              {state.errors.time ? <small>{state.errors.time}</small> : null}
            </div>
          </div>

          <div className="shop-field">
            <label htmlFor="rdv-purpose">Objet du rendez-vous</label>
            <select id="rdv-purpose" name="purpose" defaultValue="estimation">
              {PURPOSES.map((purpose) => (
                <option key={purpose.value} value={purpose.value}>
                  {purpose.label}
                </option>
              ))}
            </select>
          </div>

          <div className="shop-row">
            <div className="shop-field" data-invalid={Boolean(state.errors.firstName)}>
              <label htmlFor="rdv-firstName">Prénom</label>
              <input id="rdv-firstName" name="firstName" autoComplete="given-name" required />
              {state.errors.firstName ? <small>{state.errors.firstName}</small> : null}
            </div>
            <div className="shop-field" data-invalid={Boolean(state.errors.lastName)}>
              <label htmlFor="rdv-lastName">Nom</label>
              <input id="rdv-lastName" name="lastName" autoComplete="family-name" required />
              {state.errors.lastName ? <small>{state.errors.lastName}</small> : null}
            </div>
          </div>

          <div className="shop-row">
            <div className="shop-field" data-invalid={Boolean(state.errors.email)}>
              <label htmlFor="rdv-email">Adresse e-mail</label>
              <input id="rdv-email" name="email" type="email" autoComplete="email" required />
              {state.errors.email ? <small>{state.errors.email}</small> : null}
            </div>
            <div className="shop-field">
              <label htmlFor="rdv-phone">Téléphone</label>
              <input id="rdv-phone" name="phone" type="tel" autoComplete="tel" />
            </div>
          </div>

          <div className="shop-field">
            <label htmlFor="rdv-notes">Précisions (facultatif)</label>
            <textarea id="rdv-notes" name="notes" rows={4} />
          </div>

          {state.message ? (
            <p className="shop-feedback" data-tone="error">
              {state.message}
            </p>
          ) : null}

          <button
            className="shop-button"
            type="submit"
            disabled={state.status === "loading" || availableSlots.length === 0}
          >
            {state.status === "loading" ? "Réservation…" : "Confirmer le rendez-vous"}
          </button>
        </form>
      </div>
    </section>
  );
}
