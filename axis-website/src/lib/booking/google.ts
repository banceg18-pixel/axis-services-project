/**
 * The company's Google Calendar, through its REST API, authorised as the
 * company's Google account with an OAuth refresh token (see .env.example and
 * scripts/google-auth.mjs). The same token serves Google Drive (drive.ts).
 * Server-only.
 */

const TOKEN_URL = process.env.GOOGLE_OAUTH_TOKEN_URL || 'https://oauth2.googleapis.com/token';
const API = process.env.GOOGLE_CALENDAR_API_URL || 'https://www.googleapis.com/calendar/v3';
const calendarId = () => process.env.GOOGLE_CALENDAR_ID || 'primary';

export function calendarConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN);
}

let token: { value: string; expires: number } | null = null;

/** a short-lived access token for the company's Google account (Calendar and Drive), cached until near expiry */
export async function accessToken() {
  if (token && token.expires > Date.now() + 60_000) return token.value;
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN!,
    }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`google token: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  token = { value: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return token.value;
}

async function call(path: string, init: RequestInit = {}) {
  return fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${await accessToken()}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
    cache: 'no-store',
  });
}

/** the company calendar's busy intervals between two instants, as [start, end) UTC ms */
/* one free/busy query covers at most this long: longer spans are asked in parallel windows */
const WINDOW = 30 * 86_400_000;

/** busy intervals ([start, end] in UTC ms) of the company calendar between two instants */
export async function busyIntervals(from: number, to: number): Promise<[number, number][]> {
  const windows: [number, number][] = [];
  for (let start = from; start < to; start += WINDOW) windows.push([start, Math.min(to, start + WINDOW)]);
  return (await Promise.all(windows.map(([a, b]) => busyWindow(a, b)))).flat();
}

async function busyWindow(from: number, to: number): Promise<[number, number][]> {
  const id = calendarId();
  const res = await call('/freeBusy', {
    method: 'POST',
    body: JSON.stringify({ timeMin: new Date(from).toISOString(), timeMax: new Date(to).toISOString(), items: [{ id }] }),
  });
  if (!res.ok) throw new Error(`google freeBusy: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as {
    calendars: Record<string, { busy?: { start: string; end: string }[]; errors?: unknown[] }>;
  };
  const cal = data.calendars[id] ?? Object.values(data.calendars)[0];
  if (!cal || cal.errors?.length) throw new Error(`google freeBusy: ${JSON.stringify(cal?.errors)}`);
  return (cal.busy ?? []).map((b) => [Date.parse(b.start), Date.parse(b.end)]);
}

/**
 * One event id per slot start: Google refuses a second event with the same
 * id, which makes booking a slot atomic — two people confirming the same
 * time at the same moment can't both get it. Ids use base32hex (0-9, a-v).
 */
export const slotEventId = (start: number) => `booking${Math.round(start / 60_000).toString(32)}`;

export type CalendarEvent = {
  id: string;
  status?: string;
  etag?: string;
  hangoutLink?: string;
  htmlLink?: string;
  [key: string]: unknown;
};

/**
 * Creates the booking event on the company calendar and invites the client
 * (Google emails them the invitation and adds it to their calendar). If the
 * slot's event already exists it is taken — unless it was cancelled, in
 * which case it is revived, guarded by its etag so only one booking can win.
 */
export async function createBookingEvent(
  event: Record<string, unknown> & { id: string },
): Promise<{ status: 'created'; event: CalendarEvent } | { status: 'taken' }> {
  const base = `/calendars/${encodeURIComponent(calendarId())}/events`;
  const query = '?conferenceDataVersion=1&sendUpdates=all';

  const res = await call(base + query, { method: 'POST', body: JSON.stringify(event) });
  if (res.ok) return { status: 'created', event: (await res.json()) as CalendarEvent };
  if (res.status !== 409) throw new Error(`google insert: ${res.status} ${await res.text()}`);

  const existing = await call(`${base}/${event.id}`);
  if (!existing.ok) return { status: 'taken' };
  const current = (await existing.json()) as CalendarEvent;
  if (current.status !== 'cancelled') return { status: 'taken' };

  const revived = await call(`${base}/${event.id}${query}`, {
    method: 'PUT',
    headers: current.etag ? { 'If-Match': current.etag } : {},
    body: JSON.stringify({ ...event, status: 'confirmed' }),
  });
  if (revived.ok) return { status: 'created', event: (await revived.json()) as CalendarEvent };
  if (revived.status === 412 || revived.status === 409) return { status: 'taken' };
  throw new Error(`google revive: ${revived.status} ${await revived.text()}`);
}
