import { NextResponse } from 'next/server';
import { appointmentSchema } from '@/features/appointment/schema';
import { getMailProvider } from '@/lib/api/mail';
import { rateLimit, clientKey } from '@/lib/api/rate-limit';
import { demoReference } from '@/lib/api/reference';

export async function POST(req: Request) {
  if (!rateLimit(clientKey(req, 'appointment'), 8, 60_000)) {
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

  const parsed = appointmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Données invalides.' },
      { status: 422 },
    );
  }
  if (parsed.data.company) {
    return NextResponse.json({ ok: true, reference: demoReference() });
  }

  const { company: _company, ...data } = parsed.data;
  const reference = demoReference();
  const mail = getMailProvider();
  await mail.send({
    to: 'rendez-vous@local.test',
    subject: `Rendez-vous (${data.service}) — ${reference}`,
    text: `Service: ${data.service}\nBureau: ${data.bureau}\nDate: ${data.date} ${data.time}\n${data.salutation} ${data.firstName} ${data.lastName}\nEmail: ${data.email}\nTél: ${data.phone}\nMessage: ${data.message || '-'}`,
    meta: { ...data, reference },
  });

  return NextResponse.json({ ok: true, reference });
}
