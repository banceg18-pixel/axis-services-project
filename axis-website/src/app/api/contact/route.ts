import { NextResponse } from 'next/server';
import { site } from '@/data/site';

type Body = {
  name?: string;
  company?: string;
  size?: string;
  email?: string;
  message?: string;
  lang?: string;
};

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !site.email) {
    return NextResponse.json({ error: 'not_configured' }, { status: 503 });
  }

  const body = (await request.json()) as Body;
  const { name, company, size, email, message } = body;
  if (!name || !company || !size || !email || !message) {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: `Axis Services <contact@${new URL(site.url).hostname.replace(/^www\./, '')}>`,
      to: site.email,
      reply_to: email,
      subject: `Nouveau message de ${company}`,
      text: `Nom: ${name}\nEntreprise: ${company}\nTaille: ${size}\nEmail: ${email}\n\n${message}`,
    }),
  });

  if (!res.ok) {
    return NextResponse.json({ error: 'send_failed' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
