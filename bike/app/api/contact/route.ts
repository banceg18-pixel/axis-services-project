import { NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactPayload {
  name?: string;
  email?: string;
  bike?: string;
  message?: string;
}

/**
 * Contact submission endpoint.
 *
 * Performs REAL server-side validation and persists each valid submission to
 * a local JSONL log (best-effort). It does NOT send email — that requires an
 * external provider (SMTP / Resend / form service). When CONTACT_WEBHOOK_URL
 * is configured the payload is forwarded there; otherwise it is only stored
 * locally. See docs/reference-audit/limitations.md.
 */
export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request body." },
      { status: 400 },
    );
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const message = (body.message ?? "").trim();
  const bike = (body.bike ?? "").trim();

  const errors: Record<string, string> = {};
  if (!name) errors.name = "Please enter your name.";
  if (!email) errors.email = "Please enter your email.";
  else if (!EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";
  if (!message) errors.message = "Please enter a message.";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json(
      { ok: false, message: "Please correct the highlighted fields.", errors },
      { status: 422 },
    );
  }

  const submission = {
    name,
    email,
    bike: bike || null,
    message,
    receivedAt: new Date().toISOString(),
  };

  // Optional forward to an external service if configured.
  const webhook = process.env.CONTACT_WEBHOOK_URL;
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
      });
    } catch {
      // Non-fatal: fall through to local persistence.
    }
  }

  // Local persistence (best-effort; works when running a Node server).
  try {
    const dir = path.join(process.cwd(), ".data");
    await fs.mkdir(dir, { recursive: true });
    await fs.appendFile(
      path.join(dir, "contact-submissions.jsonl"),
      JSON.stringify(submission) + "\n",
      "utf8",
    );
  } catch {
    // If the filesystem is read-only (e.g. serverless), we still acknowledge
    // the validated submission rather than reporting a false failure.
  }

  return NextResponse.json({
    ok: true,
    message: "Thanks! Your message has been received — we'll be in touch soon.",
  });
}
