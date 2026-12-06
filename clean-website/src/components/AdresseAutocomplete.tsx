"use client";

import { useEffect, useRef, useState } from "react";
import type { Adresse } from "@/context/demandes";

type Feature = {
  properties: { label: string; city: string; postcode: string };
  geometry: { coordinates: [number, number] };
};

/**
 * Autocomplétion d'adresse via la Base Adresse Nationale (adresse.data.gouv.fr).
 * API publique, gratuite, sans clé. Renvoie l'adresse + les coordonnées GPS.
 */
export default function AdresseAutocomplete({
  value,
  onSelect,
}: {
  value?: Adresse | null;
  onSelect: (a: Adresse) => void;
}) {
  const [q, setQ] = useState(value?.label ?? "");
  const [sugg, setSugg] = useState<Feature[]>([]);
  const [ouvert, setOuvert] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [choisi, setChoisi] = useState(!!value);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (choisi || q.trim().length < 3) {
      setSugg([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setChargement(true);
      try {
        const res = await fetch(
          `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(q)}&limit=5`,
          { signal: ctrl.signal }
        );
        const data = await res.json();
        setSugg(data.features ?? []);
        setOuvert(true);
      } catch {
        /* ignore */
      } finally {
        setChargement(false);
      }
    }, 280);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, choisi]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOuvert(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function choisir(f: Feature) {
    const a: Adresse = {
      label: f.properties.label,
      ville: f.properties.city,
      codePostal: f.properties.postcode,
      lon: f.geometry.coordinates[0],
      lat: f.geometry.coordinates[1],
    };
    setQ(a.label);
    setChoisi(true);
    setOuvert(false);
    onSelect(a);
  }

  return (
    <div ref={boxRef} className="relative">
      <input
        type="text"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setChoisi(false);
        }}
        onFocus={() => sugg.length && setOuvert(true)}
        placeholder="12 rue de la Paix, 75002 Paris"
        className="champ"
        autoComplete="off"
      />
      {chargement && (
        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-ink/40">…</span>
      )}
      {ouvert && sugg.length > 0 && (
        <ul className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_24px_60px_-24px_rgba(13,21,38,0.3)]">
          {sugg.map((f, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => choisir(f)}
                className="block w-full px-4 py-3 text-left text-sm transition-colors hover:bg-beige"
              >
                {f.properties.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      {choisi && value?.lat && (
        <p className="mt-1.5 text-xs text-ink/50">
          📍 Localisation enregistrée ({value.codePostal} {value.ville})
        </p>
      )}
    </div>
  );
}
