import { getContent } from '@/content';
import { booking, type MeetingMode, type ProjectNeed, type ProjectTimeline } from '@/data/booking';
import { site } from '@/data/site';
import type { Locale } from '@/i18n/config';

export type Booking = {
  lang: Locale;
  start: number;
  end: number;
  mode: MeetingMode;
  name: string;
  email: string;
  company: string;
  phone: string;
  /** what the client told about their project */
  project: { needs: ProjectNeed[]; description: string; timeline: ProjectTimeline | '' };
  /** the names of the documents they joined */
  files: string[];
  /** the Google Meet link */
  link?: string;
  /** the booking's folder on the company's Google Drive */
  folderUrl?: string;
  /** asked for while Google Calendar isn't connected: the company confirms it by hand */
  pending?: boolean;
};

/** the project's needs and timing in words, in the booking's language (or French, for the company) */
function projectWords(b: Booking, lang: Locale = b.lang) {
  const p = getContent(lang).contact.booking.project;
  return {
    needs: b.project.needs.map((n) => p.needs[n]).join(', '),
    timeline: b.project.timeline ? p.timelines[b.project.timeline] : '',
  };
}

const modeNames: Record<Locale, Record<MeetingMode, string>> = {
  fr: { meet: 'Visio Google Meet', phone: 'Appel téléphonique' },
  en: { meet: 'Google Meet video call', phone: 'Phone call' },
};

/** the format inside a sentence: "en visio Google Meet", "a phone call" */
const modeInSentence: Record<Locale, Record<MeetingMode, string>> = {
  fr: { meet: 'en visio Google Meet', phone: 'par téléphone' },
  en: { meet: 'a Google Meet video call', phone: 'a phone call' },
};

/** "lundi 6 octobre 2026 à 09:30 (heure de Paris)" */
export function whenLabel(b: Pick<Booking, 'lang' | 'start'>) {
  const date = new Intl.DateTimeFormat(b.lang === 'fr' ? 'fr-FR' : 'en-GB', {
    timeZone: booking.timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(b.start);
  const time = new Intl.DateTimeFormat('fr-FR', { timeZone: booking.timeZone, hour: '2-digit', minute: '2-digit' }).format(b.start);
  return b.lang === 'fr' ? `${date} à ${time} (heure de Paris)` : `${date} at ${time} (Paris time)`;
}

/** how the call happens, in a sentence */
function howLine(b: Booking) {
  const fr = b.lang === 'fr';
  if (b.mode === 'phone') return fr ? `Nous vous appellerons au ${b.phone}.` : `We will call you on ${b.phone}.`;
  if (b.link) return fr ? `Lien de la réunion : ${b.link}` : `Meeting link: ${b.link}`;
  /* Google adds the Meet link to the event itself once it is created */
  return fr ? 'Le lien Google Meet figure dans cette invitation.' : 'The Google Meet link is in this invitation.';
}

/** title and description of the calendar event (seen by both sides) */
export function eventText(b: Booking) {
  const fr = b.lang === 'fr';
  const summary = fr ? `Appel découverte ${site.name} avec ${b.company}` : `${site.name} discovery call with ${b.company}`;
  const blocks = [
    fr ? `Rendez-vous de 30 minutes avec ${site.name}.` : `30-minute call with ${site.name}.`,
    `Format : ${modeNames[b.lang][b.mode]}\n${howLine(b)}`,
    [`Client : ${b.name}, ${b.company}`, `E-mail : ${b.email}`, b.phone && `${fr ? 'Téléphone' : 'Phone'} : ${b.phone}`]
      .filter(Boolean)
      .join('\n'),
    projectBlock(b),
  ];
  return { summary, description: blocks.filter(Boolean).join('\n\n') };
}

/** the project, as told by the client, for the calendar event */
function projectBlock(b: Booking) {
  const fr = b.lang === 'fr';
  const words = projectWords(b);
  return [
    fr ? `Projet : ${words.needs}` : `Project: ${words.needs}`,
    words.timeline && (fr ? `Délai souhaité : ${words.timeline}` : `Ideal timing: ${words.timeline}`),
    b.project.description,
    b.files.length > 0 && (fr ? `Documents joints : ${b.files.join(', ')}` : `Documents attached: ${b.files.join(', ')}`),
  ]
    .filter(Boolean)
    .join('\n');
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** a plain e-mail rendered as text and as simple HTML */
function mail(paragraphs: string[]) {
  const text = paragraphs.join('\n\n');
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:15px;line-height:1.6;color:#111">${paragraphs
    .map((p) => `<p style="margin:0 0 14px">${escapeHtml(p).replace(/\n/g, '<br>').replace(/(https?:\/\/\S+)/g, '<a href="$1">$1</a>')}</p>`)
    .join('')}</div>`;
  return { text, html };
}

/** the confirmation sent to the client */
export function clientMail(b: Booking) {
  const fr = b.lang === 'fr';
  const when = whenLabel(b);
  if (b.pending)
    return {
      subject: fr ? `Votre demande de rendez-vous avec ${site.name}, ${when}` : `Your call request with ${site.name}, ${when}`,
      ...mail([
        fr ? `Bonjour ${b.name},` : `Hello ${b.name},`,
        fr
          ? `Nous avons bien reçu votre demande de rendez-vous de 30 minutes : ${when}, ${modeInSentence.fr[b.mode]}.`
          : `We have received your request for a 30-minute call: ${when}, ${modeInSentence.en[b.mode]}.`,
        fr
          ? "Nous vous confirmons ce créneau très rapidement, avec l'invitation pour votre agenda. Pour le modifier, répondez simplement à cet e-mail."
          : 'We will confirm this slot shortly, with an invitation for your calendar. To change it, simply reply to this email.',
        fr ? `À très vite,\nL'équipe ${site.name}` : `Talk soon,\nThe ${site.name} team`,
      ]),
    };
  return {
    subject: fr ? `Rendez-vous confirmé avec ${site.name}, ${when}` : `Call confirmed with ${site.name}, ${when}`,
    ...mail([
      fr ? `Bonjour ${b.name},` : `Hello ${b.name},`,
      fr
        ? `Votre rendez-vous de 30 minutes avec ${site.name} est confirmé : ${when}, ${modeInSentence.fr[b.mode]}.`
        : `Your 30-minute call with ${site.name} is confirmed: ${when}, ${modeInSentence.en[b.mode]}.`,
      howLine(b),
      fr
        ? "Une invitation vous a été envoyée par Google Agenda : le rendez-vous figure déjà dans votre agenda. Pour le déplacer ou l'annuler, répondez simplement à cet e-mail."
        : 'A Google Calendar invitation has been sent to you, so the call is already in your calendar. To move or cancel it, simply reply to this email.',
      fr ? `À très vite,\nL'équipe ${site.name}` : `Talk soon,\nThe ${site.name} team`,
    ]),
  };
}

/** the notice sent to the company */
export function companyMail(b: Booking) {
  const when = whenLabel({ ...b, lang: 'fr' });
  return {
    subject: `${b.pending ? 'Demande de rendez-vous à confirmer' : 'Nouveau rendez-vous'} : ${b.company} (${b.name}), ${when}`,
    ...mail([
      b.pending
        ? `Nouvelle demande de rendez-vous sur le site pour le compte de ${b.company}. Le créneau est retenu : il n'est plus proposé aux autres visiteurs.`
        : `Nouveau rendez-vous réservé sur le site pour le compte de ${b.company}.`,
      [
        `Quand : ${when}`,
        `Format : ${modeNames.fr[b.mode]}`,
        `Client : ${b.name}`,
        `Entreprise : ${b.company}`,
        `E-mail : ${b.email}`,
        b.phone ? `Téléphone : ${b.phone}` : '',
        b.link ? `Lien : ${b.link}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
      [
        `Besoin : ${projectWords(b, 'fr').needs}`,
        projectWords(b, 'fr').timeline ? `Délai souhaité : ${projectWords(b, 'fr').timeline}` : '',
        `Projet :\n${b.project.description}`,
      ]
        .filter(Boolean)
        .join('\n'),
      b.files.length > 0
        ? `Documents joints (${b.files.length}) : ${b.files.join(', ')}. Le client les envoie depuis le site, ils arrivent dans le dossier du rendez-vous.`
        : 'Aucun document joint.',
      b.folderUrl ? `Dossier du rendez-vous sur Google Drive, avec la fiche projet :\n${b.folderUrl}` : '',
      b.pending
        ? `Le site n'est pas encore relié à Google Agenda : créez l'événement dans votre agenda en invitant ${b.email} (il recevra l'invitation et, en visio, le lien), puis confirmez-lui le rendez-vous. Répondre à cet e-mail lui écrit directement.`
        : "L'événement a été ajouté à l'agenda Google de l'entreprise, avec le client en invité.",
    ].filter(Boolean)),
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** the booking's folder name, sorting by date: "2026-10-12 10h00 · Société (Nom)" */
export function folderName(b: Booking) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: booking.timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .formatToParts(b.start)
      .map((p) => [p.type, p.value]),
  );
  const clean = (s: string) => s.replace(/[\\/:*?"<>|]+/g, ' ').trim();
  return `${parts.year}-${parts.month}-${parts.day} ${pad(Number(parts.hour))}h${parts.minute} · ${clean(b.company)} (${clean(b.name)})`;
}

/** the project sheet put in the booking's folder (a Google Doc, always in French: it is for the company) */
export function projectSheet(b: Booking) {
  const words = projectWords(b, 'fr');
  const row = (label: string, value: string) => (value ? `<p><b>${label}</b> ${escapeHtml(value)}</p>` : '');
  const booked = new Intl.DateTimeFormat('fr-FR', { timeZone: booking.timeZone, dateStyle: 'long', timeStyle: 'short' }).format(Date.now());
  return `<html><body style="font-family:Arial,sans-serif">
<h1>Rendez-vous du ${escapeHtml(whenLabel({ ...b, lang: 'fr' }))}</h1>
${row('Format :', modeNames.fr[b.mode])}${row('Lien de la réunion :', b.link ?? '')}${b.pending ? row('Statut :', 'demande à confirmer au client') : ''}
<h2>Client</h2>
${row('Nom :', b.name)}${row('Entreprise :', b.company)}${row('E-mail :', b.email)}${row('Téléphone :', b.phone)}
<h2>Projet</h2>
${row('Besoin :', words.needs)}${row('Délai souhaité :', words.timeline)}
<p>${escapeHtml(b.project.description).replace(/\n/g, '<br>')}</p>
<h2>Documents joints</h2>
${b.files.length ? `<ul>${b.files.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>` : '<p>Aucun document.</p>'}
<p style="color:#777">Réservé sur le site le ${escapeHtml(booked)}.</p>
</body></html>`;
}
