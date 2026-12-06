// Response helpers shared by every /api route, so the backend answers with one
// consistent envelope and never leaks a stack trace to the client.
import { NextResponse } from "next/server";

export interface ApiErrorBody {
  error: { code: string; message: string; details?: Record<string, string> };
}

export function json<T>(data: T, init?: ResponseInit): NextResponse {
  return NextResponse.json(data, {
    ...init,
    headers: { "cache-control": "no-store", ...(init?.headers ?? {}) },
  });
}

export function cached<T>(data: T, seconds: number): NextResponse {
  return NextResponse.json(data, {
    headers: { "cache-control": `public, max-age=${seconds}, stale-while-revalidate=${seconds * 5}` },
  });
}

export function fail(
  status: number,
  code: string,
  message: string,
  details?: Record<string, string>
): NextResponse {
  const body: ApiErrorBody = { error: { code, message, ...(details ? { details } : {}) } };
  return NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
}

export const badRequest = (message: string, details?: Record<string, string>) =>
  fail(400, "bad_request", message, details);

export const notFound = (message = "Ressource introuvable.") =>
  fail(404, "not_found", message);

/** Wraps a handler so an unexpected throw becomes a clean 500 instead of a crash. */
export function handler<A extends unknown[]>(
  fn: (...args: A) => Promise<Response> | Response
): (...args: A) => Promise<Response> {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (error) {
      console.error("[api]", error);
      return fail(500, "internal_error", "Une erreur interne est survenue.");
    }
  };
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      const parsed = await request.json();
      return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  // Progressive-enhancement: the same endpoints accept a plain <form> POST.
  try {
    const form = await request.formData();
    return Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));
  } catch {
    return {};
  }
}

/* ------------------------------------------------------------ validation */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export class ValidationError extends Error {
  constructor(readonly details: Record<string, string>) {
    super("Données du formulaire invalides.");
  }
}

export class Validator {
  private readonly errors: Record<string, string> = {};

  constructor(private readonly payload: Record<string, unknown>) {}

  string(field: string, { required = false, max = 2000, min = 0 } = {}): string | null {
    const raw = this.payload[field];
    const value = typeof raw === "string" ? raw.trim() : raw == null ? "" : String(raw).trim();
    if (!value) {
      if (required) this.errors[field] = "Ce champ est obligatoire.";
      return null;
    }
    if (value.length < min) {
      this.errors[field] = `Ce champ doit contenir au moins ${min} caractères.`;
      return null;
    }
    if (value.length > max) {
      this.errors[field] = `Ce champ ne peut pas dépasser ${max} caractères.`;
      return null;
    }
    return value;
  }

  email(field: string, { required = true } = {}): string | null {
    const value = this.string(field, { required, max: 320 });
    if (!value) return null;
    if (!EMAIL_RE.test(value)) {
      this.errors[field] = "Adresse e-mail invalide.";
      return null;
    }
    return value.toLowerCase();
  }

  integer(field: string, { required = false, min, max }: {
    required?: boolean;
    min?: number;
    max?: number;
  } = {}): number | null {
    const raw = this.payload[field];
    if (raw === undefined || raw === null || raw === "") {
      if (required) this.errors[field] = "Ce champ est obligatoire.";
      return null;
    }
    const value = Number(raw);
    if (!Number.isFinite(value)) {
      this.errors[field] = "Valeur numérique attendue.";
      return null;
    }
    const rounded = Math.trunc(value);
    if (min !== undefined && rounded < min) {
      this.errors[field] = `La valeur minimale est ${min}.`;
      return null;
    }
    if (max !== undefined && rounded > max) {
      this.errors[field] = `La valeur maximale est ${max}.`;
      return null;
    }
    return rounded;
  }

  oneOf<T extends string>(field: string, allowed: readonly T[], fallback: T): T {
    const raw = this.payload[field];
    const value = typeof raw === "string" ? raw.trim() : "";
    return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
  }

  boolean(field: string): boolean {
    const raw = this.payload[field];
    return raw === true || raw === "true" || raw === "on" || raw === "1";
  }

  /** Honeypot: silently-filled fields mean a bot; treated as a validation error. */
  honeypot(field = "website"): boolean {
    const raw = this.payload[field];
    return typeof raw === "string" && raw.trim().length > 0;
  }

  throwIfInvalid(): void {
    if (Object.keys(this.errors).length > 0) throw new ValidationError(this.errors);
  }
}

export function validationResponse(error: unknown): Response | null {
  if (error instanceof ValidationError) {
    return fail(422, "validation_failed", error.message, error.details);
  }
  return null;
}
