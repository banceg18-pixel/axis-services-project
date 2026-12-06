import { frequenceById, optionById, prestationById, typeBienById } from "@/data/catalogue";

export type DevisInput = {
  prestationId: string;
  typeBienId: string;
  surface: number;
  optionIds: string[];
  frequenceId: string;
};

export type Devis = {
  base: number;
  optionsTotal: number;
  sousTotal: number;
  remise: number;
  total: number;
  dureeMinutes: number;
  valide: boolean;
};

const VIDE: Devis = {
  base: 0,
  optionsTotal: 0,
  sousTotal: 0,
  remise: 0,
  total: 0,
  dureeMinutes: 0,
  valide: false,
};

export function calculerDevis(input: DevisInput): Devis {
  const prestation = prestationById(input.prestationId);
  const typeBien = typeBienById(input.typeBienId);
  const frequence = frequenceById(input.frequenceId);
  const surface = Number(input.surface) || 0;

  if (!prestation || !typeBien || surface <= 0) return VIDE;

  const coef = typeBien.coef;
  const base = Math.max(prestation.minimum, Math.round(surface * prestation.tarifM2 * coef));

  const optionsTotal = input.optionIds.reduce((sum, id) => {
    const opt = optionById(id);
    return sum + (opt ? opt.prix : 0);
  }, 0);

  const sousTotal = base + optionsTotal;
  const remiseTaux = frequence?.remise ?? 0;
  const remise = Math.round(sousTotal * remiseTaux);
  const total = sousTotal - remise;

  const dureeMinutes = Math.round(surface * prestation.minutesParM2);

  return { base, optionsTotal, sousTotal, remise, total, dureeMinutes, valide: true };
}
