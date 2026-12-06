import { NextResponse } from 'next/server';
import { contactSchema } from '@/features/contact/schema';
import { getMailProvider } from '@/lib/api/mail';
import { rateLimit, clientKey } from '@/lib/api/rate-limit';
import { demoReference } from '@/lib/api/reference';

export async function POST(req: Request) {
  if (!rateLimit(clientKey(req, 'contact'), 5, 60_000)) {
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

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Données invalides.' },
      { status: 422 },
    );
  }
  if (parsed.data.company) {
    // honeypot rempli → simulate ok sans traitement
    return NextResponse.json({ ok: true, reference: demoReference() });
  }

  const { company: _company, ...data } = parsed.data;
  const reference = demoReference();
  // Capture locale uniquement — aucune donnée envoyée au site source (MISSION §2).
  const mail = getMailProvider();
  await mail.send({
    to: 'contact@local.test',
    subject: `Contact (${data.type}) — ${reference}`,
    text: `Type: ${data.type}\nAgence: ${data.location}\nNom: ${data.firstName} ${data.lastName}\nEmail: ${data.email}\nTél: ${data.phone}\n\n${data.message}`,
    meta: { ...data, reference },
  });

  return NextResponse.json({ ok: true, reference });
}
