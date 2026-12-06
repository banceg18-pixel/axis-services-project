/**
 * MailProvider — MISSION §32.5.
 * En local : `outbox` écrit les emails dans `.mail-outbox/` (aucun email réel envoyé,
 * aucune donnée transmise au site source ou à ses prestataires — MISSION §2).
 * Interface prête pour un fournisseur réel (SMTP, API) en production.
 */
import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  meta?: Record<string, unknown>;
}

export interface MailProvider {
  send(message: MailMessage): Promise<{ id: string }>;
}

class OutboxMailProvider implements MailProvider {
  private dir = path.join(process.cwd(), '.mail-outbox');

  async send(message: MailMessage): Promise<{ id: string }> {
    fs.mkdirSync(this.dir, { recursive: true });
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const file = path.join(this.dir, `${id}.json`);
    fs.writeFileSync(
      file,
      JSON.stringify({ id, sentAt: new Date().toISOString(), ...message }, null, 2),
    );
    return { id };
  }
}

class NoopMailProvider implements MailProvider {
  async send(): Promise<{ id: string }> {
    return { id: 'noop' };
  }
}

export function getMailProvider(): MailProvider {
  const provider = process.env.MAIL_PROVIDER || 'outbox';
  switch (provider) {
    case 'outbox':
      return new OutboxMailProvider();
    default:
      return new NoopMailProvider();
  }
}
