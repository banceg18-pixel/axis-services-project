import { NextResponse } from "next/server";
import { getHomeContent } from "@/lib/wordpress";
import { isBackofficeConfigured, sendToBackoffice } from "@/lib/backoffice";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/**
 * Sends a contact-form request to the company inbox through Resend
 * (https://resend.com/docs/api-reference/emails/send-email).
 * Without RESEND_API_KEY the request is refused (503) so the form never shows
 * a fake success — the visitor gets the phone/e-mail fallback instead.
 */
export async function POST(req: Request) {
  const { contact } = await getHomeContent();
  const fallback = `Écrivez-nous à ${contact.email} ou appelez le ${contact.phone}.`;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field. Pretend success to bots.
  if (clip(body?.website, 200)) return NextResponse.json({ ok: true });

  const nom = clip(body?.nom, 120);
  const email = clip(body?.email, 200);
  const telephone = clip(body?.telephone, 40);
  const besoin = clip(body?.besoin, 80);
  const message = clip(body?.message, 5000);

  if (!nom) return NextResponse.json({ error: "Indiquez votre nom." }, { status: 400 });
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Indiquez une adresse e-mail valide." }, { status: 400 });
  }
  if (!message && !besoin) {
    return NextResponse.json({ error: "Décrivez votre besoin." }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey && !isBackofficeConfigured()) {
    console.error("Contact form: neither RESEND_API_KEY nor the back office is configured");
    return NextResponse.json(
      { error: `L'envoi en ligne est momentanément indisponible. ${fallback}` },
      { status: 503 }
    );
  }

  // Back office (« Commandes ») and e-mail in parallel: one success is enough.
  const [stored, mailed] = await Promise.all([
    sendToBackoffice({
      type: "contact",
      ref: `CT-${Date.now()}`,
      customer: { firstName: nom, email, phone: telephone || undefined },
      need: besoin || undefined,
      message: message || undefined,
    }),
    apiKey ? sendEmail(apiKey) : Promise.resolve(false),
  ]);
  if (stored || mailed) return NextResponse.json({ ok: true });
  return NextResponse.json({ error: `L'envoi a échoué. ${fallback}` }, { status: 502 });

  async function sendEmail(key: string): Promise<boolean> {
    const text = [
      `Nom : ${nom}`,
      `E-mail : ${email}`,
      `Téléphone : ${telephone || "—"}`,
      `Besoin : ${besoin || "—"}`,
      "",
      message || "(pas de message)",
    ].join("\n");

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.CONTACT_FROM || "Site Simon Transit <onboarding@resend.dev>",
          to: [process.env.CONTACT_TO || contact.email],
          reply_to: email,
          subject: `Demande de contact — ${besoin || "site web"} — ${nom}`.replace(/[\r\n]+/g, " "),
          text,
        }),
      });
      if (!res.ok) console.error("Resend error", res.status, await res.text().catch(() => ""));
      return res.ok;
    } catch (e) {
      console.error("Resend request failed", e);
      return false;
    }
  }
}
