'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { fieldClass, labelClass } from '@/components/forms/fields';
import Select from '@/components/forms/Select';
import ArrowButton from '@/components/ui/ArrowButton';
import { getContent } from '@/content';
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
import type { Locale } from '@/i18n/config';
import { cn } from '@/lib/cn';

type Day = { date: string; slots: { start: string; time: string }[] };
type Fields = { name: string; email: string; company: string; phone: string; website: string };
type FieldError = Partial<Record<'name' | 'email' | 'company' | 'phone', string>>;
type ProjectError = Partial<Record<'needs' | 'description', string>>;
type Done = { start: string; mode: MeetingMode; link: string | null; confirmed: boolean; email: string; phone: string };
type Transfer = { name: string; progress: number; state: 'waiting' | 'sending' | 'done' | 'failed' };

const EMPTY: Fields = { name: '', email: '', company: '', phone: '', website: '' };
/* format, day, time, project, documents, details; the confirmation comes after */
const STEPS = 6;
const [PROJECT, DOCUMENTS, DETAILS] = [3, 4, 5];
/** the pause after a choice, so the picked option shows before the next step slides in */
const ADVANCE_MS = 260;
const DAY_MS = 86_400_000;
const MAX_BYTES = uploadRules.maxMegabytes * 1024 * 1024;
const ACCEPT = uploadRules.extensions.map((e) => `.${e}`).join(',');

function ModeIcon({ mode }: { mode: MeetingMode }) {
  if (mode === 'phone')
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    );
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="2.5" y="6" width="13" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="m15.5 10.5 6-3.5v10l-6-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function FileIcon() {
  return (
    <svg width="16" height="18" viewBox="0 0 16 18" fill="none" aria-hidden className="shrink-0 text-white/60">
      <path d="M9.5 1H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6.5L9.5 1Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M9.5 1v5.5H15" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/** A labelled field whose label turns into the error message, red: an error never adds a line. */
function Field({ id, label, error, children }: { id: string; label: ReactNode; error?: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={cn(labelClass, 'truncate', error && 'text-[#f0a3a3]')}>
        {error ? <span role="alert">{error}</span> : label}
      </label>
      {children}
    </div>
  );
}

const toDate = (utc: number) => new Date(utc).toISOString().slice(0, 10);

/** `month` ('2026-10') plus `n` months */
function addMonths(month: string, n: number) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + n, 1));
  return d.toISOString().slice(0, 7);
}

/**
 * The whole month as a calendar page: six weeks from the Monday on or before
 * the 1st (always six, so the page keeps its height from one month to the
 * next), `null` for the days of the months around it.
 */
function monthGrid(month: string) {
  const [y, m] = month.split('-').map(Number);
  const first = Date.UTC(y, m - 1, 1);
  const monday = first - ((new Date(first).getUTCDay() + 6) % 7) * DAY_MS;
  return Array.from({ length: 42 }, (_, i) => {
    const date = toDate(monday + i * DAY_MS);
    return date.startsWith(month) ? date : null;
  });
}

/** sends one file's bytes to its Drive upload link, reporting progress; true once Drive has it */
function sendFile(url: string, file: File, onProgress: (share: number) => void) {
  return new Promise<boolean>((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => resolve(xhr.status >= 200 && xhr.status < 300);
    xhr.onerror = () => resolve(false);
    xhr.send(file);
  });
}

/**
 * Books a 30-minute call, one step at a time inside a frame that keeps the
 * same height throughout: the format (Google Meet or phone), the day (a
 * month calendar, the arrows turning to the months bookable ahead; only the
 * days with free slots can be picked), the time, the project (what it is
 * about, a few words, when), documents to join (dropped or browsed, checked
 * against `uploads` in data/booking.ts), then name, e-mail and company. The
 * choices of the first steps slide the next one in; "Back" returns to the
 * previous one, and the choices made so far sit under the progress bar.
 * The free slots (and whether documents can be joined) come from
 * /api/booking/slots, loaded while the format is being picked. On
 * confirmation the client gets the calendar invitation and a recap e-mail,
 * and the documents go from here straight into the booking's folder on the
 * company's Google Drive, each with its progress (until Google is connected,
 * `confirmed: false`: the company confirms by hand, and documents can't be
 * joined). If the slot was taken in the meantime, the slots reload and the
 * time step comes back.
 */
export default function BookingWidget({ lang }: { lang: Locale }) {
  const t = getContent(lang).contact.booking;
  const [phase, setPhase] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [days, setDays] = useState<Day[]>([]);
  const [canUpload, setCanUpload] = useState(false);
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<MeetingMode | null>(null);
  const [date, setDate] = useState<string | null>(null);
  /* the month on show in the calendar ('2026-10'), and which way it last moved */
  const [month, setMonth] = useState<string | null>(null);
  const [monthStep, setMonthStep] = useState(0);
  const [start, setStart] = useState<string | null>(null);
  const [needs, setNeeds] = useState<ProjectNeed[]>([]);
  const [description, setDescription] = useState('');
  const [timeline, setTimeline] = useState<ProjectTimeline | ''>('');
  const [projectErrors, setProjectErrors] = useState<ProjectError>({});
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [values, setValues] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<FieldError>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [slotNotice, setSlotNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const advance = useRef<number>();
  const moved = useRef(false);

  const locale = lang === 'fr' ? 'fr-FR' : 'en-GB';
  const fmt = useCallback(
    (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: booking.timeZone, ...o }).format(new Date(iso)),
    [locale],
  );
  const dayFmt = useCallback(
    (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...o }).format(new Date(`${d}T12:00:00Z`)),
    [locale],
  );
  const clean = (s: string) => s.replace('.', '');
  const megabytes = (bytes: number) =>
    `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(Math.max(0.1, bytes / 1024 / 1024))} ${lang === 'fr' ? 'Mo' : 'MB'}`;

  const load = useCallback(async () => {
    setPhase('loading');
    try {
      const res = await fetch('/api/booking/slots', { cache: 'no-store' });
      if (!res.ok) {
        setPhase('unavailable');
        return;
      }
      const data = (await res.json()) as { days: Day[]; uploads?: boolean };
      setDays(data.days);
      setCanUpload(Boolean(data.uploads));
      setMonth((m) => m ?? data.days[0]?.date.slice(0, 7) ?? null);
      setPhase('ready');
    } catch {
      setPhase('unavailable');
    }
  }, []);

  useEffect(() => {
    load();
    return () => window.clearTimeout(advance.current);
  }, [load]);

  /* the new step takes the focus (for keyboards and screen readers), once the visitor has moved */
  useEffect(() => {
    if (moved.current) panels.current[done ? STEPS : step]?.focus({ preventScroll: true });
  }, [step, done]);

  const go = (next: number, delay = 0) => {
    window.clearTimeout(advance.current);
    moved.current = true;
    if (delay) advance.current = window.setTimeout(() => setStep(next), delay);
    else setStep(next);
  };

  const byDate = useMemo(() => new Map(days.map((d) => [d.date, d])), [days]);
  const day = date ? byDate.get(date) : undefined;
  /* the months that can be shown: from the first open day's to the last one's */
  const firstMonth = days[0]?.date.slice(0, 7);
  const lastMonth = days[days.length - 1]?.date.slice(0, 7);
  const grid = useMemo(() => (month ? monthGrid(month) : []), [month]);
  /* Monday to Sunday, from any week (5 to 11 January 2026) */
  const weekdays = Array.from({ length: 7 }, (_, i) => clean(dayFmt(`2026-01-${String(5 + i).padStart(2, '0')}`, { weekday: 'short' })));
  const turnMonth = (n: number) => {
    if (!month) return;
    setMonthStep(n);
    setMonth(addMonths(month, n));
  };

  /* what has been chosen so far, under the progress bar */
  const summary = [
    mode && t.modes[mode].label,
    date && step > 1 && dayFmt(date, { weekday: 'long', day: 'numeric', month: 'long' }),
    start && step > 2 && fmt(start, { hour: '2-digit', minute: '2-digit' }),
  ].filter(Boolean) as string[];

  const set = (key: keyof Fields) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const toggleNeed = (need: ProjectNeed) => {
    setNeeds((current) => (current.includes(need) ? current.filter((n) => n !== need) : [...current, need]));
    setProjectErrors((prev) => ({ ...prev, needs: undefined }));
  };

  const projectDone = () => {
    const next: ProjectError = {};
    if (needs.length === 0) next.needs = t.errors.needs;
    if (description.trim().length < 10) next.description = t.errors.description;
    setProjectErrors(next);
    if (Object.keys(next).length === 0) go(DOCUMENTS);
  };

  /** adds dropped or browsed files: within the count, the size and the accepted types (the first problem is said) */
  const addFiles = (list: FileList | File[]) => {
    let problem: string | null = null;
    const next = [...files];
    for (const file of Array.from(list)) {
      const extension = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';
      if (next.some((f) => f.name === file.name && f.size === file.size)) continue;
      if (next.length >= uploadRules.maxFiles) problem ??= t.errors.tooManyFiles.replace('{max}', String(uploadRules.maxFiles));
      else if (!uploadRules.extensions.includes(extension)) problem ??= t.errors.badType.replace('{name}', file.name);
      else if (file.size > MAX_BYTES) problem ??= t.errors.tooBig.replace('{name}', file.name).replace('{size}', String(uploadRules.maxMegabytes));
      else next.push(file);
    }
    setFiles(next);
    setFileError(problem);
  };

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragging(false);
    if (canUpload && e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  /** after the booking: each document to its upload link, one after another */
  const sendDocuments = async (links: { name: string; url: string }[]) => {
    const queue = files.map((f, i) => ({ file: f, url: links.length === files.length ? links[i]?.url : undefined }));
    setTransfers(queue.map(({ file, url }) => ({ name: file.name, progress: 0, state: url ? 'waiting' : 'failed' })));
    for (let i = 0; i < queue.length; i++) {
      const { file, url } = queue[i];
      if (!url) continue;
      const update = (patch: Partial<Transfer>) => setTransfers((all) => all.map((tr, j) => (j === i ? { ...tr, ...patch } : tr)));
      update({ state: 'sending' });
      const ok = await sendFile(url, file, (share) => update({ progress: share }));
      update({ state: ok ? 'done' : 'failed', progress: ok ? 1 : 0 });
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!start || !mode || submitting) return;
    const next: FieldError = {};
    if (!values.name.trim()) next.name = t.errors.name;
    if (!values.company.trim()) next.company = t.errors.company;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) next.email = t.errors.email;
    if ((mode === 'phone' || values.phone.trim()) && !/^\+?[\d\s().-]{6,20}$/.test(values.phone.trim())) next.phone = t.errors.phone;
    setErrors(next);
    setFormError(null);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...values,
          start,
          mode,
          lang,
          project: { needs, description: description.trim(), timeline },
          files: canUpload ? files.map((f) => ({ name: f.name, size: f.size, type: f.type })) : [],
        }),
      });
      if (res.status === 201) {
        const data = (await res.json()) as Omit<Done, 'email' | 'phone'> & { uploads?: { name: string; url: string }[] };
        moved.current = true;
        setDone({ ...data, email: values.email.trim(), phone: values.phone.trim() });
        if (canUpload && files.length) sendDocuments(data.uploads ?? []);
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: string[] };
      if (res.status === 409 || data.error === 'invalid_slot') {
        /* back to the times, with fresh slots */
        setStart(null);
        setSlotNotice(t.errors.slotTaken);
        await load();
        go(2);
      } else if (res.status === 429) setFormError(t.errors.tooMany);
      else if (res.status === 503) setFormError(t.errors.notConfigured);
      else if (data.error === 'invalid_fields' && data.fields) {
        const fields = data.fields;
        const map: FieldError = {};
        for (const f of fields) if (['name', 'email', 'company', 'phone'].includes(f)) map[f as keyof FieldError] = t.errors[f as keyof FieldError];
        setErrors(map);
        /* a problem in an earlier step: back to it */
        if (fields.includes('needs') || fields.includes('description')) {
          setProjectErrors({
            needs: fields.includes('needs') ? t.errors.needs : undefined,
            description: fields.includes('description') ? t.errors.description : undefined,
          });
          go(PROJECT);
        } else if (fields.includes('files')) {
          setFileError(t.errors.tooManyFiles.replace('{max}', String(uploadRules.maxFiles)));
          go(DOCUMENTS);
        }
      } else setFormError(t.errors.generic);
    } catch {
      setFormError(t.errors.generic);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setDone(null);
    setValues(EMPTY);
    setFormError(null);
    setSlotNotice(null);
    setMode(null);
    setDate(null);
    setStart(null);
    setMonth(null);
    setNeeds([]);
    setDescription('');
    setTimeline('');
    setFiles([]);
    setFileError(null);
    setTransfers([]);
    go(0);
    load();
  };

  /** one step of the stack: shown when current, slid aside (and out of reach) otherwise */
  const panel = (index: number, children: ReactNode) => {
    const current = done ? index === STEPS : index === step;
    const before = done ? index < STEPS : index < step;
    return (
      <div
        key={index}
        ref={(el) => {
          panels.current[index] = el;
        }}
        tabIndex={-1}
        aria-hidden={!current || undefined}
        className={cn(
          '[grid-area:1/1] min-w-0 outline-none transition-[opacity,transform,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          current ? 'visible translate-x-0 opacity-100' : cn('pointer-events-none invisible opacity-0', before ? '-translate-x-8' : 'translate-x-8'),
        )}
      >
        {children}
      </div>
    );
  };

  const stepLabels = [t.steps.mode, t.steps.day, t.steps.time, t.steps.project, t.steps.documents, t.steps.details];
  const timelineLabels = projectTimelines.map((k) => t.project.timelines[k]);
  const sent = transfers.length > 0 && transfers.every((tr) => tr.state === 'done' || tr.state === 'failed');
  const failed = transfers.some((tr) => tr.state === 'failed');

  return (
    <div className="flex flex-1 flex-col border-t border-white/[0.08] pt-6">
      {/* where we are: step n of 6, its name, the way back, the progress, the choices so far */}
      <div className={cn('transition-opacity duration-500', done && 'pointer-events-none opacity-0')} aria-hidden={done ? true : undefined}>
        <div className="flex items-center justify-between gap-4">
          <p className="flex min-w-0 items-baseline gap-3" aria-live="polite">
            <span className="shrink-0 font-mono text-[12px] text-green">
              <span className="tb:hidden">
                {step + 1}/{STEPS}
              </span>
              <span className="hidden tb:inline">{t.stepOf.replace('{n}', String(step + 1)).replace('{total}', String(STEPS))}</span>
            </span>
            <span className="truncate text-[15px] font-medium text-white">{stepLabels[step]}</span>
          </p>
          <button
            type="button"
            onClick={() => go(Math.max(0, step - 1))}
            disabled={step === 0 || !!done}
            className="inline-flex shrink-0 items-center gap-2 text-[14px] text-grey-light transition-[color,opacity] duration-300 hover:text-white disabled:pointer-events-none disabled:opacity-0"
          >
            <svg width="14" height="10" viewBox="0 0 16 12" fill="none" aria-hidden>
              <path d="M15 6H1M6 1 1 6l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t.back}
          </button>
        </div>
        <div className="mt-4 grid grid-cols-6 gap-1.5" aria-hidden>
          {stepLabels.map((label, i) => (
            <span key={label} className="h-[3px] overflow-hidden rounded-full bg-white/10">
              <span
                className={cn(
                  'block h-full origin-left bg-green transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                  i <= step ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </span>
          ))}
        </div>
        <p className="mt-3 h-5 truncate text-[13px] text-white/45 first-letter:uppercase">{summary.join(' · ')}</p>
      </div>

      {/* every step stacked in the same cell: the frame keeps the tallest one's height
          (or more, when the card is stretched to match the message card) */}
      <div className="mt-5 grid flex-1">
        {panel(
          0,
          <div role="radiogroup" aria-label={t.steps.mode} className="grid grid-cols-2 gap-3">
            {meetingModes.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => {
                  setMode(m);
                  go(1, ADVANCE_MS);
                }}
                className={cn(
                  'group flex min-h-[148px] flex-col items-start rounded-label border p-4 text-left transition-colors duration-300 tb:p-5',
                  mode === m ? 'border-green bg-green/[0.08]' : 'border-white/10 hover:border-white/30',
                )}
              >
                <span
                  className={cn(
                    'grid h-11 w-11 place-items-center rounded-full transition-colors duration-300',
                    mode === m ? 'bg-green text-jet' : 'bg-white/[0.06] text-white group-hover:text-green',
                  )}
                >
                  <ModeIcon mode={m} />
                </span>
                <span className="mt-auto pt-6 text-[16px] font-medium text-white tb:text-[17px]">{t.modes[m].label}</span>
                <span className="mt-1 text-[13px] leading-snug text-white/45">{t.modes[m].hint}</span>
              </button>
            ))}
          </div>,
        )}

        {panel(
          1,
          phase === 'loading' ? (
            <div aria-busy="true" aria-label={t.loading} className="grid grid-cols-7 gap-1.5 pt-[66px]">
              {Array.from({ length: 35 }, (_, i) => (
                <span key={i} className="h-[40px] animate-pulse rounded-label bg-white/[0.05] tb:h-[44px]" />
              ))}
            </div>
          ) : phase === 'unavailable' || days.length === 0 ? (
            <div className="rounded-label border border-white/10 bg-white/[0.03] p-5">
              <p className="text-[15px] leading-[1.6] text-grey-light">{phase === 'unavailable' ? t.errors.generic : t.noSlots}</p>
              <a href="#message" className="mt-3 inline-block text-[15px] text-white underline underline-offset-4 hover:text-green">
                {getContent(lang).contact.formTitle}
              </a>
            </div>
          ) : (
            <div>
              <div className="mb-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => turnMonth(-1)}
                  disabled={!month || month <= (firstMonth ?? '')}
                  aria-label={lang === 'fr' ? 'Mois précédent' : 'Previous month'}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white transition-[border-color,opacity] duration-300 hover:border-green/60 disabled:pointer-events-none disabled:opacity-25"
                >
                  <svg width="8" height="12" viewBox="0 0 8 12" fill="none" aria-hidden>
                    <path d="M6.5 1 1.5 6l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <p className="text-[16px] font-medium capitalize text-white" aria-live="polite">
                  {month ? dayFmt(`${month}-01`, { month: 'long', year: 'numeric' }) : ''}
                </p>
                <button
                  type="button"
                  onClick={() => turnMonth(1)}
                  disabled={!month || month >= (lastMonth ?? '')}
                  aria-label={lang === 'fr' ? 'Mois suivant' : 'Next month'}
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-white transition-[border-color,opacity] duration-300 hover:border-green/60 disabled:pointer-events-none disabled:opacity-25"
                >
                  <svg width="8" height="12" viewBox="0 0 8 12" fill="none" aria-hidden>
                    <path d="m1.5 1 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              <div className="grid grid-cols-7 gap-1.5 pb-1.5 text-center text-[11px] capitalize text-white/45 tb:text-[12px]">
                {weekdays.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>
              <motion.div
                key={month}
                initial={{ opacity: 0, x: monthStep * 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-7 gap-1.5"
              >
                {grid.map((d, i) => {
                  if (!d) return <span key={i} aria-hidden className="h-[40px] tb:h-[44px]" />;
                  const open = byDate.has(d);
                  const picked = d === date;
                  return (
                    <button
                      key={d}
                      type="button"
                      disabled={!open}
                      aria-pressed={picked}
                      aria-label={dayFmt(d, { weekday: 'long', day: 'numeric', month: 'long' })}
                      onClick={() => {
                        setDate(d);
                        setStart(null);
                        setSlotNotice(null);
                        go(2, ADVANCE_MS);
                      }}
                      className={cn(
                        'h-[40px] rounded-label border text-[15px] font-medium tabular-nums transition-colors duration-300 tb:h-[44px]',
                        picked
                          ? 'border-white bg-white text-jet'
                          : open
                            ? 'border-white/10 text-white hover:border-green/60'
                            : 'cursor-default border-transparent text-white/20',
                      )}
                    >
                      {Number(d.slice(8))}
                    </button>
                  );
                })}
              </motion.div>
            </div>
          ),
        )}

        {panel(
          2,
          <div>
            <p className="mb-4 flex items-baseline justify-between gap-4">
              <span className="text-[16px] font-medium text-white first-letter:uppercase">
                {date ? dayFmt(date, { weekday: 'long', day: 'numeric', month: 'long' }) : ''}
              </span>
              <span className="shrink-0 text-[12px] text-white/45">{t.timeZoneNote}</span>
            </p>
            {slotNotice && (
              <p role="alert" className="mb-4 text-[14px] text-[#f0a3a3]">
                {slotNotice}
              </p>
            )}
            <div className="grid grid-cols-4 gap-2 tb:grid-cols-6">
              {(day?.slots ?? []).map((s) => (
                <button
                  key={s.start}
                  type="button"
                  aria-pressed={start === s.start}
                  onClick={() => {
                    setStart(s.start);
                    setSlotNotice(null);
                    go(PROJECT, ADVANCE_MS);
                  }}
                  className={cn(
                    'rounded-label border py-[10px] text-[15px] tabular-nums transition-colors duration-300',
                    start === s.start ? 'border-green bg-green font-medium text-jet' : 'border-white/10 text-white hover:border-green/60',
                  )}
                >
                  {s.time}
                </button>
              ))}
            </div>
          </div>,
        )}

        {panel(
          PROJECT,
          <div className="flex h-full flex-col gap-4">
            <fieldset className="min-w-0">
              {/* the label and its hint, or (in their place, on one line) the error */}
              <legend className={cn(labelClass, 'flex w-full items-baseline justify-between gap-3')}>
                {projectErrors.needs ? (
                  <span role="alert" className="truncate text-[#f0a3a3]">
                    {projectErrors.needs}
                  </span>
                ) : (
                  <>
                    <span className="truncate">{t.project.needsLabel}</span>
                    <span className="shrink-0 text-white/35">{t.project.needsHint}</span>
                  </>
                )}
              </legend>
              <div className="flex flex-wrap gap-2">
                {projectNeeds.map((need) => {
                  const on = needs.includes(need);
                  return (
                    <button
                      key={need}
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      onClick={() => toggleNeed(need)}
                      className={cn(
                        'inline-flex items-center gap-2 rounded-label border px-3 py-2 text-[14px] transition-colors duration-300',
                        on ? 'border-green bg-green/[0.1] text-white' : 'border-white/10 text-grey-light hover:border-white/30 hover:text-white',
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          'grid h-4 w-4 shrink-0 place-items-center rounded-[4px] border transition-colors duration-300',
                          on ? 'border-green bg-green text-jet' : 'border-white/25',
                        )}
                      >
                        {on && (
                          <svg width="9" height="7" viewBox="0 0 10 8" fill="none">
                            <path d="m1 4 2.8 2.8L9 1" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </span>
                      {t.project.needs[need]}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <Field id="bk-description" label={t.project.descriptionLabel} error={projectErrors.description}>
              <textarea
                id="bk-description"
                rows={3}
                placeholder={t.project.descriptionPlaceholder}
                className={cn(fieldClass, 'resize-none')}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setProjectErrors((prev) => ({ ...prev, description: undefined }));
                }}
                aria-invalid={Boolean(projectErrors.description)}
              />
            </Field>
            <div>
              <label htmlFor="bk-timeline" className={labelClass}>
                {t.project.timelineLabel} <span className="text-white/35">({t.optional})</span>
              </label>
              <Select
                id="bk-timeline"
                value={timeline ? t.project.timelines[timeline] : ''}
                options={timelineLabels}
                placeholder={t.project.timelinePlaceholder}
                onChange={(label) => setTimeline(projectTimelines[timelineLabels.indexOf(label)] ?? '')}
              />
            </div>
            <div className="mt-auto pt-1">
              <ArrowButton type="button" onClick={projectDone} className="w-full justify-center">
                {t.project.next}
              </ArrowButton>
            </div>
          </div>,
        )}

        {panel(
          DOCUMENTS,
          <div className="flex h-full flex-col gap-3">
            <p className="text-[14px] leading-[1.55] text-grey-light">{t.documents.intro}</p>
            <label
              htmlFor="bk-files"
              onDragOver={(e) => {
                e.preventDefault();
                if (canUpload) setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-label border border-dashed px-4 py-6 text-center transition-colors duration-300 focus-within:border-green',
                !canUpload
                  ? 'cursor-not-allowed border-white/10 opacity-60'
                  : dragging
                    ? 'cursor-copy border-green bg-green/[0.06]'
                    : 'cursor-pointer border-white/20 hover:border-white/40',
              )}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden className="mb-1 text-green">
                <path d="M12 16V4m0 0L7 9m5-5 5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
              <span className="text-[15px] font-medium text-white">{t.documents.drop}</span>
              <span className="text-[13px] text-green underline-offset-4">{t.documents.browse}</span>
              <span className="mt-1 text-[12px] leading-snug text-white/45">
                {canUpload
                  ? t.documents.limits.replace('{max}', String(uploadRules.maxFiles)).replace('{size}', String(uploadRules.maxMegabytes))
                  : t.documents.unavailable}
              </span>
              <input
                id="bk-files"
                type="file"
                multiple
                accept={ACCEPT}
                disabled={!canUpload}
                className="sr-only"
                onChange={(e) => {
                  if (e.target.files) addFiles(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>
            <p role="alert" className="min-h-[1.3em] text-[13px] leading-[1.3] text-[#f0a3a3]">
              {fileError}
            </p>
            {/* the chosen files; past three, the list scrolls rather than growing the frame */}
            <ul className="flex max-h-[136px] flex-col gap-1.5 overflow-y-auto">
              {files.map((file) => (
                <li key={`${file.name}-${file.size}`} className="flex items-center gap-3 rounded-label border border-white/10 px-3 py-2">
                  <FileIcon />
                  <span className="min-w-0 flex-1 truncate text-[14px] text-white">{file.name}</span>
                  <span className="shrink-0 text-[12px] tabular-nums text-white/45">{megabytes(file.size)}</span>
                  <button
                    type="button"
                    aria-label={`${t.documents.remove} ${file.name}`}
                    onClick={() => {
                      setFiles((all) => all.filter((f) => f !== file));
                      setFileError(null);
                    }}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
                      <path d="m1.5 1.5 7 7m0-7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-1">
              <ArrowButton type="button" onClick={() => go(DETAILS)} className="w-full justify-center">
                {files.length > 0 ? t.documents.next : t.documents.skip}
              </ArrowButton>
            </div>
          </div>,
        )}

        {panel(
          DETAILS,
          <form onSubmit={onSubmit} noValidate className="flex h-full flex-col gap-3 tb:gap-4">
            <div className="grid gap-3 tb:grid-cols-2 tb:gap-4">
              <Field id="bk-name" label={t.nameLabel} error={errors.name}>
                <input id="bk-name" autoComplete="name" className={fieldClass} value={values.name} onChange={set('name')} aria-invalid={Boolean(errors.name)} />
              </Field>
              <Field id="bk-email" label={t.emailLabel} error={errors.email}>
                <input id="bk-email" type="email" autoComplete="email" className={fieldClass} value={values.email} onChange={set('email')} aria-invalid={Boolean(errors.email)} />
              </Field>
              <Field id="bk-company" label={t.companyLabel} error={errors.company}>
                <input id="bk-company" autoComplete="organization" className={fieldClass} value={values.company} onChange={set('company')} aria-invalid={Boolean(errors.company)} />
              </Field>
              <Field
                id="bk-phone"
                label={
                  <>
                    {t.phoneLabel}
                    {mode !== 'phone' && <span className="text-white/35"> ({t.optional})</span>}
                  </>
                }
                error={errors.phone}
              >
                <input id="bk-phone" type="tel" autoComplete="tel" className={fieldClass} value={values.phone} onChange={set('phone')} aria-invalid={Boolean(errors.phone)} />
              </Field>
            </div>
            {/* left empty by people, filled in by bots */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={values.website} onChange={set('website')} />
            {/* at the bottom: the button across the width, room kept under it for a sending error */}
            <div className="mt-auto flex flex-col gap-2 pt-1">
              <ArrowButton type="submit" disabled={submitting} className="w-full justify-center">
                {submitting ? t.submitting : t.submit}
              </ArrowButton>
              <p role="alert" className="line-clamp-2 min-h-[2.6em] text-[13px] leading-[1.3] text-[#f0a3a3]">
                {formError}
              </p>
            </div>
          </form>,
        )}

        {panel(
          STEPS,
          done && (
            <div role="status" className="flex h-full flex-col justify-center">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-green text-jet">
                <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden>
                  <path d="M2 8.5 7.5 14 18 2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <p className="mt-5 font-display text-[clamp(26px,2.4vw,36px)] font-semibold leading-[1.1] tracking-[-0.03em] text-white">
                {done.confirmed ? t.successTitle : t.pendingTitle}
              </p>
              <p className="mt-3 text-[17px] text-white first-letter:uppercase">
                {fmt(done.start, { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} · {t.modes[done.mode].label}
              </p>
              <p className="mt-4 max-w-[520px] text-[15px] leading-[1.6] text-grey-light">
                {(done.confirmed ? t.successBody : t.pendingBody).replace('{email}', done.email)}
              </p>
              {done.mode === 'phone' ? (
                <p className="mt-3 text-[15px] text-white">{t.phoneNote.replace('{phone}', done.phone)}</p>
              ) : (
                done.confirmed &&
                done.link && (
                  <p className="mt-3 text-[15px]">
                    <span className="block text-grey-light">{t.joinLabel}</span>
                    <a href={done.link} target="_blank" rel="noopener noreferrer" className="break-all text-green underline-offset-4 hover:underline">
                      {done.link}
                    </a>
                  </p>
                )
              )}

              {/* the documents on their way to Drive */}
              {transfers.length > 0 && (
                <div className="mt-6 border-t border-white/[0.08] pt-4">
                  <p className="text-[14px] font-medium text-white" aria-live="polite">
                    {!sent ? t.documents.uploading : failed ? t.documents.failed : t.documents.uploaded}
                  </p>
                  <ul className="mt-3 flex max-h-[120px] flex-col gap-2 overflow-y-auto">
                    {transfers.map((tr, i) => (
                      <li key={`${tr.name}-${i}`} className="flex items-center gap-3">
                        <span className="min-w-0 flex-1 truncate text-[13px] text-white/80">{tr.name}</span>
                        <span className="h-[3px] w-20 shrink-0 overflow-hidden rounded-full bg-white/10">
                          <span
                            className={cn('block h-full origin-left transition-transform duration-300', tr.state === 'failed' ? 'bg-[#f0a3a3]' : 'bg-green')}
                            style={{ transform: `scaleX(${tr.state === 'failed' ? 1 : tr.progress})` }}
                          />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button type="button" onClick={reset} className="mt-6 self-start text-[15px] text-white underline underline-offset-4 transition-colors hover:text-green">
                {t.another}
              </button>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
