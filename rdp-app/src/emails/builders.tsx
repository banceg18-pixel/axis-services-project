import type { ReactElement } from "react";
import { buildRdpFile } from "@/domain/provisioning";
import type { translator } from "@/i18n/translator";
import { TransactionalEmail, type DetailRow } from "./OrderEmails";

// Customer emails of the order and server lifecycle (docs/RDPFLEX_SPEC.md §8).
// Pure: data in, subject + React element out, so every email can be rendered
// in unit tests (content, no provider name). Sent by src/server/notifications.tsx.

type T = ReturnType<typeof translator>;

export type EmailAttachment = { filename: string; content: string; contentType: string };

export type BuiltEmail = {
  subject: string;
  /** Identifier stored in email_logs. */
  template: string;
  react: ReactElement;
  attachments?: EmailAttachment[];
};

const TIME_ZONE = "Europe/Paris";
export const formatDate = (d: Date) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: TIME_ZONE }).format(d);
export const formatDateTime = (d: Date) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: TIME_ZONE }).format(d);

export type OrderReceivedData = {
  customerName: string;
  reference: string;
  amount: string;
  configuration: string;
  city: string;
  durationDays: number;
  orderUrl: string;
};

export function buildOrderReceivedEmail(t: T, d: OrderReceivedData): BuiltEmail {
  return {
    subject: t("emails.orderReceived.subject", { reference: d.reference }),
    template: "order.received",
    react: (
      <TransactionalEmail
        preview={t("emails.orderReceived.preview")}
        title={t("emails.orderReceived.title")}
        greeting={t("emails.greeting", { name: d.customerName })}
        paragraphs={[t("emails.orderReceived.body", { amount: d.amount, reference: d.reference })]}
        rows={[
          { label: t("emails.orderReceived.configuration"), value: d.configuration },
          { label: t("emails.orderReceived.city"), value: d.city },
          { label: t("emails.orderReceived.duration"), value: t("common.durationDays", { days: d.durationDays }) },
          { label: t("emails.orderReceived.total"), value: d.amount },
        ]}
        cta={{ label: t("emails.orderReceived.cta"), url: d.orderUrl }}
        footer={t("emails.footer")}
      />
    ),
  };
}

export type ServerAccessData = {
  customerName: string;
  hostname: string;
  city: string;
  ipv4: string;
  port: number;
  username: string;
  /** null: the password is only shown in the customer space (admin setting). */
  password: string | null;
  windowsVersion: string;
  expiresAt: Date;
  spaceUrl: string;
  guideUrl: string;
};

export function buildRdpReadyEmail(t: T, d: ServerAccessData): BuiltEmail {
  const file = `${d.hostname}.rdp`;
  const rows: DetailRow[] = [
    { label: t("emails.ready.city"), value: d.city },
    { label: t("emails.ready.address"), value: d.ipv4, mono: true },
    { label: t("emails.ready.port"), value: String(d.port), mono: true },
    { label: t("emails.ready.username"), value: d.username, mono: true },
    { label: t("emails.ready.password"), value: d.password ?? t("emails.ready.passwordInSpace"), mono: d.password !== null },
    { label: t("emails.ready.windows"), value: t("common.windowsServer", { version: d.windowsVersion }) },
    { label: t("emails.ready.expires"), value: formatDateTime(d.expiresAt) },
  ];
  return {
    subject: t("emails.ready.subject", { name: d.hostname }),
    template: "server.ready",
    react: (
      <TransactionalEmail
        preview={t("emails.ready.preview")}
        title={t("emails.ready.title")}
        greeting={t("emails.greeting", { name: d.customerName })}
        paragraphs={[d.password ? t("emails.ready.body") : t("emails.ready.bodyNoPassword")]}
        rows={rows}
        after={[t("emails.ready.attachment", { file })]}
        stepsTitle={t("emails.ready.stepsTitle")}
        steps={[t("emails.ready.stepWindows"), t("emails.ready.stepOther"), t("emails.ready.stepLinux"), t("emails.ready.stepLogin")]}
        notes={[
          { tone: "info", text: t("emails.ready.security") },
          { tone: "warning", text: t("emails.ready.rules") },
        ]}
        cta={{ label: t("emails.ready.cta"), url: d.spaceUrl }}
        secondaryLink={{ label: t("emails.ready.guide"), url: d.guideUrl }}
        footer={t("emails.serverFooter")}
      />
    ),
    attachments: [
      { filename: file, content: buildRdpFile({ host: d.ipv4, port: d.port, username: d.username }), contentType: "application/x-rdp" },
    ],
  };
}

export type DeliveryFailedData = { customerName: string; reference: string; city: string; amount: string; orderUrl: string };

export function buildDeliveryFailedEmail(t: T, d: DeliveryFailedData): BuiltEmail {
  return {
    subject: t("emails.deliveryFailed.subject", { reference: d.reference }),
    template: "order.delivery_failed",
    react: (
      <TransactionalEmail
        preview={t("emails.deliveryFailed.preview")}
        title={t("emails.deliveryFailed.title")}
        greeting={t("emails.greeting", { name: d.customerName })}
        paragraphs={[t("emails.deliveryFailed.body", { city: d.city }), t("emails.deliveryFailed.refund", { amount: d.amount })]}
        after={[t("emails.deliveryFailed.support")]}
        cta={{ label: t("emails.deliveryFailed.cta"), url: d.orderUrl }}
        footer={t("emails.footer")}
      />
    ),
  };
}

export type LifecycleData = {
  customerName: string;
  hostname: string;
  city: string;
  expiresAt: Date;
  deleteAt: Date;
  /** Renewal page of the server in the customer space. */
  renewUrl: string;
};

export function buildReminderEmail(t: T, d: LifecycleData & { daysLeft: number }): BuiltEmail {
  return {
    subject: t("emails.reminder.subject", { name: d.hostname, days: d.daysLeft }),
    template: "server.reminder",
    react: (
      <TransactionalEmail
        preview={t("emails.reminder.preview")}
        title={t("emails.reminder.title")}
        greeting={t("emails.greeting", { name: d.customerName })}
        paragraphs={[t("emails.reminder.body", { name: d.hostname, city: d.city, date: formatDateTime(d.expiresAt) })]}
        notes={[{ tone: "warning", text: t("emails.reminder.after", { deleteDate: formatDate(d.deleteAt) }) }]}
        cta={{ label: t("emails.reminder.cta"), url: d.renewUrl }}
        footer={t("emails.serverFooter")}
      />
    ),
  };
}

export function buildSuspendedEmail(t: T, d: LifecycleData & { reason?: string | null; byUs?: boolean }): BuiltEmail {
  if (d.byUs) {
    return {
      subject: t("emails.suspendedByUs.subject", { name: d.hostname }),
      template: "server.suspended_by_admin",
      react: (
        <TransactionalEmail
          preview={t("emails.suspendedByUs.preview")}
          title={t("emails.suspendedByUs.title")}
          greeting={t("emails.greeting", { name: d.customerName })}
          paragraphs={[t("emails.suspendedByUs.body", { name: d.hostname }), ...(d.reason ? [t("emails.suspendedByUs.reason", { reason: d.reason })] : [])]}
          after={[t("emails.suspendedByUs.support")]}
          cta={{ label: t("emails.suspendedByUs.cta"), url: d.renewUrl }}
          footer={t("emails.serverFooter")}
        />
      ),
    };
  }
  return {
    subject: t("emails.suspended.subject", { name: d.hostname }),
    template: "server.suspended",
    react: (
      <TransactionalEmail
        preview={t("emails.suspended.preview")}
        title={t("emails.suspended.title")}
        greeting={t("emails.greeting", { name: d.customerName })}
        paragraphs={[t("emails.suspended.body", { date: formatDateTime(d.expiresAt) })]}
        notes={[{ tone: "danger", text: t("emails.suspended.deadline", { deleteDate: formatDateTime(d.deleteAt) }) }]}
        cta={{ label: t("emails.suspended.cta"), url: d.renewUrl }}
        footer={t("emails.serverFooter")}
      />
    ),
  };
}

export function buildReactivatedEmail(t: T, d: { customerName: string; hostname: string; expiresAt: Date; spaceUrl: string }): BuiltEmail {
  return {
    subject: t("emails.reactivated.subject", { name: d.hostname }),
    template: "server.reactivated",
    react: (
      <TransactionalEmail
        preview={t("emails.reactivated.preview")}
        title={t("emails.reactivated.title")}
        greeting={t("emails.greeting", { name: d.customerName })}
        paragraphs={[t("emails.reactivated.body", { name: d.hostname, date: formatDateTime(d.expiresAt) })]}
        cta={{ label: t("emails.reactivated.cta"), url: d.spaceUrl }}
        footer={t("emails.serverFooter")}
      />
    ),
  };
}

export function buildDeletedEmail(t: T, d: { customerName: string; hostname: string; date: Date; byUs?: boolean; orderUrl: string }): BuiltEmail {
  return {
    subject: t("emails.deleted.subject", { name: d.hostname }),
    template: "server.deleted",
    react: (
      <TransactionalEmail
        preview={t("emails.deleted.preview")}
        title={t("emails.deleted.title")}
        greeting={t("emails.greeting", { name: d.customerName })}
        paragraphs={[d.byUs ? t("emails.deleted.bodyByUs", { name: d.hostname, date: formatDate(d.date) }) : t("emails.deleted.body", { name: d.hostname, date: formatDate(d.date) })]}
        after={[t("emails.deleted.again")]}
        cta={{ label: t("emails.deleted.cta"), url: d.orderUrl }}
        footer={t("emails.serverFooter")}
      />
    ),
  };
}

export function buildRenewedEmail(
  t: T,
  d: { customerName: string; hostname: string; amount: string; days: number; newExpiry: Date; reactivated: boolean; spaceUrl: string },
): BuiltEmail {
  return {
    subject: t("emails.renewed.subject", { name: d.hostname, date: formatDate(d.newExpiry) }),
    template: "renewal.confirmed",
    react: (
      <TransactionalEmail
        preview={t("emails.renewed.preview")}
        title={t("emails.renewed.title")}
        greeting={t("emails.greeting", { name: d.customerName })}
        paragraphs={[t("emails.renewed.body", { amount: d.amount, name: d.hostname, days: d.days })]}
        rows={[{ label: t("emails.renewed.newDate"), value: formatDateTime(d.newExpiry) }]}
        notes={d.reactivated ? [{ tone: "success", text: t("emails.renewed.reactivated") }] : undefined}
        cta={{ label: t("emails.renewed.cta"), url: d.spaceUrl }}
        footer={t("emails.serverFooter")}
      />
    ),
  };
}
