import "server-only";
import { render } from "@react-email/render";
import type { ReactElement } from "react";
import { Resend } from "resend";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";

// Transactional email sending. Transport chosen by EMAIL_TRANSPORT:
// "console" prints the email (with its links) in the server logs for local
// development; "resend" sends it. Every attempt is recorded in email_logs.

export type SendEmailInput = {
  to: string;
  subject: string;
  /** Template identifier stored in email_logs (e.g. "auth.verify"). */
  template: string;
  react: ReactElement;
  userId?: string;
  orderId?: string;
  /** Address the recipient replies to (e.g. the customer, for support requests). */
  replyTo?: string;
  /** Files attached to the email (e.g. the .rdp connection file). */
  attachments?: Array<{ filename: string; content: string; contentType?: string }>;
};

export type SendEmailResult = { status: "sent" | "logged" | "failed" };

let resendClient: Resend | null = null;

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const config = env();
  const [html, text] = await Promise.all([render(input.react), render(input.react, { plainText: true })]);

  let status: SendEmailResult["status"];
  let providerMessageId: string | undefined;
  let error: string | undefined;

  if (config.EMAIL_TRANSPORT === "console") {
    const files = input.attachments?.length ? `\n[email] pièces jointes : ${input.attachments.map((a) => a.filename).join(", ")}` : "";
    console.info(`\n[email] → ${input.to}\n[email] ${input.subject}${files}\n${text}\n`);
    status = "logged";
  } else {
    resendClient ??= new Resend(config.RESEND_API_KEY);
    const result = await resendClient.emails.send({
      from: config.EMAIL_FROM,
      to: input.to,
      subject: input.subject,
      html,
      text,
      replyTo: input.replyTo,
      attachments: input.attachments?.map((a) => ({ filename: a.filename, content: Buffer.from(a.content, "utf8"), contentType: a.contentType })),
    });
    if (result.error) {
      status = "failed";
      error = result.error.message;
      console.error("[email] send failed:", input.template, result.error.message);
    } else {
      status = "sent";
      providerMessageId = result.data?.id;
    }
  }

  await prisma.emailLog
    .create({
      data: {
        to: input.to,
        subject: input.subject,
        template: input.template,
        status,
        providerMessageId,
        error,
        userId: input.userId,
        orderId: input.orderId,
      },
    })
    .catch((e: unknown) => console.error("[email] could not write email_logs:", e));

  return { status };
}
