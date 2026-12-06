# Strata — replica

A faithful Next.js reproduction of the Strata Webflow template
(https://strata-webflow-template-for-technology.webflow.io/).

- `REPLICATION_AUDIT.md` — what was measured on the reference site: routes,
  design tokens, components, animations, assets, responsive behaviour.
- `REPLICATION_REPORT.md` — what was built, how it was verified, and what
  differs.

## Stack

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion.
Geist and Geist Mono are self-hosted from `public/fonts`; every image, logo and
icon is served locally from `public/`.

## Commands

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm start
npm run lint
npm run typecheck
```

## Online booking (contact page)

Visitors book a 30-minute call (Google Meet or phone) straight into
the company's Google Calendar: the event is created with the client invited
— Google e-mails them the invitation and adds it to their calendar, with a
Meet link for video calls — and both sides get a recap e-mail through Resend.
Each slot maps to one fixed event id, so two people can never book the same
time; slots already busy in the calendar are never offered.

Along the way the client tells about their project (needs, a few words,
timing) and can join documents (5 files, 15 MB each). Each booking gets its
own folder on the company's Google Drive, inside "Axis Services · Rendez-vous
du site": a project sheet (Google Doc) and the documents, which the browser
sends straight to Drive. The company's e-mail links to the folder.

- Opening hours, slot length, notice and horizon: `src/data/booking.ts`.
- Project questions and document rules: `src/data/booking.ts` (labels in
  the content files).
- Setup (Google OAuth client with Calendar and Drive, refresh token, Resend):
  see `.env.example`, then `node scripts/google-auth.mjs` once.
- Until the Google variables are set, the form still works: the slot is held
  and the request e-mailed to the company (Resend needed), which adds it to
  its calendar and confirms it to the client by hand. Held slots live in
  memory, per server instance, so connect Google for the full guarantee.

## Layout

```
src/
├── app/
│   ├── layout.tsx          fonts + metadata
│   ├── (site)/             pages that share navbar, CTA and footer
│   ├── coming-soon/        standalone, no chrome
│   └── not-found.tsx
├── components/
│   ├── layout/             Navbar, Footer, FixedBackground
│   ├── sections/           one file per page section
│   ├── cards/              Project, Blog, Team
│   ├── forms/              Contact, Newsletter
│   └── ui/                 Button, Reveal, Accordion, …
├── data/                   site, services, projects, posts, team
└── lib/
```

## Design tokens

Colours, type scale, spacing and radii live as CSS custom properties in
`src/app/globals.css` and are mirrored in `tailwind.config.ts`. Headings are
fluid (`vw`) with the same breakpoints as the reference: 479 / 767 / 991.
