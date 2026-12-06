// Newsletter e-mails: the confirmation sent when someone subscribes (double
// opt-in), and the announcement of each new actualité to confirmed subscribers.
//
// Subscribers live in WordPress (wp-admin ▸ Newsletter) when it is configured,
// else in data/runtime/subscribers.json. Links in the e-mails carry a token
// signed with NEWSLETTER_SECRET (or, failing that, the SMTP password) so that
// nobody can confirm or unsubscribe an address that is not theirs.
import { createHmac, timingSafeEqual } from "node:crypto";
import { BRAND_NAME } from "@/content/brand";
import { SITE_URL } from "@/content/site";
import { isMailerConfigured, sendMail } from "./mailer";
import { insert, list, upsert } from "./store";
import { isWordPressConfigured, wpAuth, wpForm } from "./wp";
import type { NewsPost } from "./types";

export interface Subscriber {
  id: string;
  email: string;
  createdAt: string;
  confirmedAt: string | null;
  source: string;
  status: "pending" | "confirmed" | "unsubscribed";
}

interface WpSubscriber {
  id: number;
  meta: { mj_email: string; mj_status: Subscriber["status"]; mj_source: string };
}

function secret(): string | null {
  return process.env.NEWSLETTER_SECRET?.trim() || process.env.SMTP_PASS?.trim() || null;
}

/** Signed token of an address, for its confirmation / unsubscribe links. */
export function newsletterToken(email: string): string | null {
  const key = secret();
  return key ? createHmac("sha256", key).update(`newsletter:${email.trim().toLowerCase()}`).digest("hex").slice(0, 32) : null;
}

export function isValidToken(email: string, token: string | null | undefined): boolean {
  const expected = newsletterToken(email);
  if (!expected || !token || token.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(token));
}

/** The public site's address for links in e-mails (the request's own origin as a fallback). */
export function siteBase(origin?: string | null): string {
  if (SITE_URL && !/example\.com/.test(SITE_URL)) return SITE_URL;
  return (origin ?? "").replace(/\/+$/, "") || SITE_URL;
}

function link(base: string, path: string, email: string): string {
  const url = new URL(path, `${base}/`);
  url.searchParams.set("email", email);
  url.searchParams.set("token", newsletterToken(email) ?? "");
  return url.toString();
}

/* ------------------------------------------------------------ storage */

async function findWp(email: string): Promise<WpSubscriber | null> {
  const result = await wpAuth<WpSubscriber[]>("/mj/v1/subscribers", { method: "GET", params: { "meta[mj_email]": email } });
  return result.ok ? (result.data?.[0] ?? null) : null;
}

export async function getSubscriber(email: string): Promise<Pick<Subscriber, "email" | "status"> | null> {
  if (isWordPressConfigured()) {
    const wp = await findWp(email);
    if (wp) return { email, status: wp.meta.mj_status };
  }
  return list<Subscriber>("subscribers").find((s) => s.email === email) ?? null;
}

/** Records an address as pending (new or back from "unsubscribed"). */
export async function addPending(email: string, source: string): Promise<void> {
  if (isWordPressConfigured()) {
    const result = await wpAuth("/mj/v1/subscribers", { ...wpForm({ mj_email: email, mj_status: "pending", mj_source: source }) });
    if (result.ok) return;
  }
  const existing = list<Subscriber>("subscribers").find((s) => s.email === email);
  if (existing) {
    if (existing.status !== "confirmed") await upsert<Subscriber>("subscribers", { ...existing, status: "pending", source });
    return;
  }
  await insert<Subscriber>("subscribers", {
    id: "",
    email,
    createdAt: new Date().toISOString(),
    confirmedAt: null,
    source,
    status: "pending",
  });
}

export async function setStatus(email: string, status: "confirmed" | "unsubscribed"): Promise<boolean> {
  if (isWordPressConfigured()) {
    const wp = await findWp(email);
    if (wp) {
      const result = await wpAuth(`/mj/v1/subscribers/${wp.id}`, { ...wpForm({ mj_status: status }), method: "PATCH" });
      if (result.ok) return true;
    }
  }
  const existing = list<Subscriber>("subscribers").find((s) => s.email === email);
  if (!existing) return false;
  await upsert<Subscriber>("subscribers", {
    ...existing,
    status,
    confirmedAt: status === "confirmed" ? (existing.confirmedAt ?? new Date().toISOString()) : existing.confirmedAt,
  });
  return true;
}

async function confirmedSubscribers(): Promise<string[]> {
  if (isWordPressConfigured()) {
    const result = await wpAuth<WpSubscriber[]>("/mj/v1/subscribers", {
      method: "GET",
      params: { "meta[mj_status]": "confirmed", limit: "500" },
    });
    if (result.ok && result.data) return [...new Set(result.data.map((s) => s.meta.mj_email).filter(Boolean))];
  }
  return [...new Set(list<Subscriber>("subscribers").filter((s) => s.status === "confirmed").map((s) => s.email))];
}

/* ------------------------------------------------------------- e-mails */

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The shared frame of the newsletter e-mails (inline styles: e-mail clients). */
function layout(content: string, footer: string): string {
  return `<!doctype html><html lang="fr"><body style="margin:0;padding:0;background:#f5f6f8;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f6f8;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;">
<tr><td style="background:#1f3352;padding:22px 28px;color:#e6d9b0;font-size:22px;font-weight:bold;letter-spacing:.5px;">${escape(BRAND_NAME)}</td></tr>
<tr><td style="padding:28px;color:#1a1a1a;font-size:15px;line-height:1.6;">${content}</td></tr>
<tr><td style="padding:18px 28px;background:#fbf8f1;color:#6b7280;font-size:12px;line-height:1.5;">${footer}</td></tr>
</table></td></tr></table></body></html>`;
}

const button = (href: string, label: string) =>
  `<a href="${escape(href)}" style="display:inline-block;background:#cdb27a;color:#1f3352;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:8px;">${escape(label)}</a>`;

/** Double opt-in: the link that turns a pending address into a subscriber. */
export async function sendConfirmation(email: string, origin?: string | null): Promise<{ sent: boolean; reason?: string }> {
  if (!isMailerConfigured()) return { sent: false, reason: "SMTP non configuré" };
  if (!newsletterToken(email)) return { sent: false, reason: "NEWSLETTER_SECRET manquant" };
  const base = siteBase(origin);
  const confirm = link(base, "/newsletter/confirmer/", email);
  const html = layout(
    `<h1 style="margin:0 0 12px;color:#1f3352;font-size:20px;">Confirmez votre inscription</h1>
<p style="margin:0 0 20px;">Merci de votre intérêt pour la newsletter de ${escape(BRAND_NAME)}. Cliquez sur le bouton ci-dessous pour confirmer votre adresse : vous recevrez ensuite nos actualités dès leur publication.</p>
<p style="margin:0 0 20px;">${button(confirm, "Je confirme mon inscription")}</p>
<p style="margin:0;color:#6b7280;font-size:13px;">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br><a href="${escape(confirm)}" style="color:#1f3352;word-break:break-all;">${escape(confirm)}</a></p>`,
    `Vous recevez cet e-mail car cette adresse a été saisie sur ${escape(base.replace(/^https?:\/\//, ""))}. Si ce n'est pas vous, ignorez-le : aucune inscription ne sera enregistrée sans votre confirmation.`
  );
  const text = `Confirmez votre inscription à la newsletter de ${BRAND_NAME} :\n${confirm}\n\nSi ce n'est pas vous, ignorez cet e-mail.`;
  const result = await sendMail({ to: email, subject: `Confirmez votre inscription — ${BRAND_NAME}`, html, text });
  return { sent: result.sent, reason: result.skipped };
}

/** One e-mail per confirmed subscriber, each with its own unsubscribe link. */
export async function broadcastNews(post: NewsPost, origin?: string | null): Promise<{ recipients: number; sent: number; failed: number; reason?: string }> {
  if (!isMailerConfigured()) return { recipients: 0, sent: 0, failed: 0, reason: "SMTP non configuré" };
  const already = list<{ id: string; postId: string }>("newsletter-sent").some((entry) => entry.postId === post.id);
  if (already) return { recipients: 0, sent: 0, failed: 0, reason: "déjà envoyée" };

  const base = siteBase(origin);
  const url = `${base}/actualites/${encodeURIComponent(post.slug)}/`;
  const recipients = await confirmedSubscribers();
  // Recorded before sending: a second trigger for the same post never mails twice.
  await insert("newsletter-sent", { id: "", postId: post.id, slug: post.slug, sentAt: new Date().toISOString(), recipients: recipients.length });

  let sent = 0;
  let failed = 0;
  for (const email of recipients) {
    const unsubscribe = link(base, "/newsletter/desinscription/", email);
    const html = layout(
      `<p style="margin:0 0 8px;color:#ae9a63;font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;">Nouvelle actualité</p>
<h1 style="margin:0 0 14px;color:#1f3352;font-size:22px;line-height:1.3;">${escape(post.title)}</h1>
${post.image ? `<p style="margin:0 0 16px;"><img src="${escape(post.image.startsWith("http") ? post.image : `${base}${post.image}`)}" alt="" width="544" style="max-width:100%;height:auto;border-radius:8px;"></p>` : ""}
${post.excerpt ? `<p style="margin:0 0 20px;">${escape(post.excerpt)}</p>` : ""}
<p style="margin:0;">${button(url, "Lire l’article")}</p>`,
      `Vous recevez cet e-mail car vous êtes inscrit à la newsletter de ${escape(BRAND_NAME)}. <a href="${escape(unsubscribe)}" style="color:#1f3352;">Se désinscrire</a>.`
    );
    const text = `${post.title}\n\n${post.excerpt}\n\nLire l'article : ${url}\n\nSe désinscrire : ${unsubscribe}`;
    try {
      const result = await sendMail({ to: email, subject: `${post.title} — ${BRAND_NAME}`, html, text });
      if (result.sent) sent++;
      else failed++;
    } catch (error) {
      failed++;
      console.error("[newsletter] envoi échoué", email, error);
    }
  }
  return { recipients: recipients.length, sent, failed };
}
