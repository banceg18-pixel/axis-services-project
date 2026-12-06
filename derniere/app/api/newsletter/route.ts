import { NextResponse } from 'next/server';
import { newsletterSchema } from '@/features/newsletter/schema';
import { getMailProvider } from '@/lib/api/mail';
import { rateLimit, clientKey } from '@/lib/api/rate-limit';

export async function POST(req: Request) {
  if (!rateLimit(clientKey(req, 'newsletter'), 5, 60_000)) {
    return NextResponse.json(
      { ok: false, error: 'Trop de tentatives. Réessayez dans une minute.' },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Requête invalide.' }, { status: 400 });
  }

  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message || 'Données invalides.';
    return NextResponse.json({ ok: false, error: first }, { status: 422 });
  }

  // Honeypot rempli → on répond « ok » sans rien faire (anti-spam discret).
  if (parsed.data.company) {
    return NextResponse.json({ ok: true });
  }

  // Aucune donnée envoyée au site source : capture locale via le MailProvider.
  const mail = getMailProvider();
  await mail.send({
    to: 'newsletter@local.test',
    subject: 'Nouvelle inscription newsletter',
    text: `Inscription : ${parsed.data.email}`,
    meta: { email: parsed.data.email },
  });

  return NextResponse.json({ ok: true });
}
