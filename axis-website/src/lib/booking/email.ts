import { site } from '@/data/site';

const RESEND_URL = process.env.RESEND_API_URL || 'https://api.resend.com/emails';

/** where booking notices go: BOOKING_NOTIFY_EMAIL, else the site's contact address */
export const companyInbox = () => process.env.BOOKING_NOTIFY_EMAIL || site.email;

/**
 * Sends one e-mail through Resend (the provider the contact form already
 * uses). Returns false — and never throws — when it isn't configured or fails:
 * a booking stands even if a confirmation e-mail doesn't go out.
 */
export async function sendMail(to: string, mail: { subject: string; text: string; html: string }, replyTo?: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey || !to) return false;
  try {
    const res = await fetch(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: `${site.name} <contact@${new URL(site.url).hostname.replace(/^www\./, '')}>`,
        to,
        reply_to: replyTo,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
      }),
      cache: 'no-store',
    });
    if (!res.ok) console.error('booking mail:', res.status, await res.text());
    return res.ok;
  } catch (error) {
    console.error('booking mail:', error);
    return false;
  }
}
