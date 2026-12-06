import { NextResponse } from 'next/server';
import {
  booking,
  meetingModes,
  projectNeeds,
  projectTimelines,
  uploads as uploadRules,
  type MeetingMode,
  type ProjectNeed,
  type ProjectTimeline,
} from '@/data/booking';
import { isLocale } from '@/i18n/config';
import { clearAvailability } from '@/lib/booking/availability';
import { createBookingFolder, createDoc, uploadLink } from '@/lib/booking/drive';
import { companyInbox, sendMail } from '@/lib/booking/email';
import { busyIntervals, calendarConfigured, createBookingEvent, slotEventId } from '@/lib/booking/google';
import { holdSlot, releaseSlot } from '@/lib/booking/holds';
import { clientMail, companyMail, eventText, folderName, projectSheet, type Booking } from '@/lib/booking/messages';
import { findSlot, overlaps } from '@/lib/booking/slots';

export const dynamic = 'force-dynamic';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]{6,20}$/;

/* best-effort brake on scripted abuse: a few bookings per address per 10 minutes */
const WINDOW = 10 * 60_000;
const MAX_PER_WINDOW = 4;
const recent = new Map<string, number[]>();
function tooMany(ip: string, now: number) {
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > MAX_PER_WINDOW;
}

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

type FileInfo = { name: string; size: number; type: string };

/** the documents announced with the booking (their bytes come later, straight to Drive); null if any breaks the rules */
function announcedFiles(value: unknown): FileInfo[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > uploadRules.maxFiles) return null;
  const files: FileInfo[] = [];
  for (const f of value as Record<string, unknown>[]) {
    /* no folders in a name, nothing invisible */
    const name = text(f?.name, 180).replace(/[\\/\u0000-\u001f]+/g, '_');
    const size = Number(f?.size);
    const extension = name.split('.').pop()?.toLowerCase() ?? '';
    if (!name || !Number.isInteger(size) || size <= 0 || size > uploadRules.maxMegabytes * 1024 * 1024) return null;
    if (!name.includes('.') || !uploadRules.extensions.includes(extension)) return null;
    files.push({ name, size, type: text(f?.type, 120) });
  }
  return files;
}

/** where the request comes from, for the upload links: its Origin when it is this host, else this host */
function siteOrigin(request: Request) {
  const own = new URL(request.url);
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? own.host;
  try {
    if (origin && new URL(origin).host === host) return origin;
  } catch {
    /* a malformed Origin: fall back to this host */
  }
  return `${own.protocol}//${host}`;
}

/**
 * POST /api/booking — books a call: checks the slot is offered and free,
 * creates the event on the company's Google Calendar with the client invited
 * (and a Meet link for video calls), files the booking in its own folder on
 * the company's Google Drive (a project sheet, and one upload link per
 * announced document, returned as `uploads` for the browser to send them
 * straight to Drive), then e-mails both sides. 409 when the slot has just
 * been taken. Drive trouble never fails a booking: `uploads` is then empty.
 * Until Google Calendar is connected, the slot is held and the request
 * e-mailed to the company, which confirms it to the client (the site can't
 * see its agenda yet): `confirmed: false`, or 503 if that e-mail can't go.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  /* a field humans never see: bots fill it in */
  if (text(body.website, 200)) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const lang = typeof body.lang === 'string' && isLocale(body.lang) ? body.lang : 'fr';
  const mode = body.mode as MeetingMode;
  const b = {
    name: text(body.name, 120),
    email: text(body.email, 200),
    company: text(body.company, 160),
    phone: text(body.phone, 30),
  };
  const raw = (body.project ?? {}) as Record<string, unknown>;
  const project = {
    needs: Array.isArray(raw.needs) ? projectNeeds.filter((n) => (raw.needs as unknown[]).includes(n)) : ([] as ProjectNeed[]),
    description: text(raw.description, 3000),
    timeline: projectTimelines.includes(raw.timeline as ProjectTimeline) ? (raw.timeline as ProjectTimeline) : ('' as const),
  };
  const files = announcedFiles(body.files);
  const invalid: string[] = [];
  if (!meetingModes.includes(mode)) invalid.push('mode');
  if (!b.name) invalid.push('name');
  if (!b.company) invalid.push('company');
  if (!EMAIL.test(b.email)) invalid.push('email');
  if ((mode === 'phone' || b.phone) && !PHONE.test(b.phone)) invalid.push('phone');
  if (project.needs.length === 0) invalid.push('needs');
  if (project.description.length < 10) invalid.push('description');
  if (!files) invalid.push('files');
  if (invalid.length) return NextResponse.json({ error: 'invalid_fields', fields: invalid }, { status: 400 });

  const now = Date.now();
  const slot = findSlot(Date.parse(String(body.start)), now);
  if (!slot) return NextResponse.json({ error: 'invalid_slot' }, { status: 400 });

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  if (tooMany(ip, now)) return NextResponse.json({ error: 'too_many' }, { status: 429 });

  const documents = files ?? [];
  const details: Booking = { lang, start: slot.start, end: slot.end, mode, ...b, project, files: documents.map((f) => f.name) };
  const inbox = companyInbox();
  const reply = (link: string | null, confirmed: boolean, uploads: { name: string; url: string }[] = []) =>
    NextResponse.json(
      { start: new Date(slot.start).toISOString(), end: new Date(slot.end).toISOString(), mode, link, confirmed, uploads },
      { status: 201 },
    );

  if (!calendarConfigured()) {
    if (!holdSlot(slot)) return NextResponse.json({ error: 'slot_taken' }, { status: 409 });
    clearAvailability();
    /* no Drive without Google: the project travels in the e-mail, documents can't be taken */
    const request: Booking = { ...details, files: [], pending: true };
    if (!(await sendMail(inbox, companyMail(request), b.email))) {
      releaseSlot(slot.start);
      clearAvailability();
      return NextResponse.json({ error: 'not_configured' }, { status: 503 });
    }
    await sendMail(b.email, clientMail(request), inbox || undefined);
    return reply(null, false);
  }

  try {
    /* the company's own meetings block slots too */
    if (overlaps(slot, await busyIntervals(slot.start, slot.end))) {
      clearAvailability();
      return NextResponse.json({ error: 'slot_taken' }, { status: 409 });
    }

    const { summary, description } = eventText(details);
    const id = slotEventId(slot.start);

    const result = await createBookingEvent({
      id,
      summary,
      description,
      start: { dateTime: new Date(slot.start).toISOString(), timeZone: booking.timeZone },
      end: { dateTime: new Date(slot.end).toISOString(), timeZone: booking.timeZone },
      attendees: [{ email: b.email, displayName: b.name }],
      location: mode === 'phone' ? b.phone : undefined,
      guestsCanInviteOthers: false,
      guestsCanModify: false,
      reminders: { useDefault: true },
      extendedProperties: { private: { source: 'website', mode } },
      ...(mode === 'meet'
        ? { conferenceData: { createRequest: { requestId: `${id}-${now}`, conferenceSolutionKey: { type: 'hangoutsMeet' } } } }
        : {}),
    });
    clearAvailability();
    if (result.status === 'taken') return NextResponse.json({ error: 'slot_taken' }, { status: 409 });

    const confirmed: Booking = { ...details, link: result.event.hangoutLink };

    /* its folder on Drive: the project sheet, and a way in for each document */
    let links: { name: string; url: string }[] = [];
    try {
      const folder = await createBookingFolder(folderName(confirmed));
      confirmed.folderUrl = folder.url;
      const origin = siteOrigin(request);
      [links] = await Promise.all([
        Promise.all(documents.map(async (f) => ({ name: f.name, url: await uploadLink(folder.id, f, origin) }))),
        createDoc(folder.id, 'Fiche projet', projectSheet(confirmed)),
      ]);
    } catch (error) {
      console.error('booking drive:', error);
      links = [];
    }

    await Promise.all([
      sendMail(b.email, clientMail(confirmed), inbox || undefined),
      sendMail(inbox, companyMail(confirmed), b.email),
    ]);
    return reply(confirmed.link ?? null, true, links);
  } catch (error) {
    console.error('booking:', error);
    return NextResponse.json({ error: 'unavailable' }, { status: 502 });
  }
}
