import { render } from "@react-email/render";
import { PageHeader } from "@/components/admin/AdminShell";
import { EmptyRow, Table, Td, Th } from "@/components/admin/Table";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { sampleEmails } from "@/emails/samples";
import { translator } from "@/i18n/translator";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";
export const metadata = { title: "E-mails" };

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Paris" });

/**
 * Customer email templates (docs/RDPFLEX_SPEC.md §9, "modèles d'e-mails"):
 * preview of each one with sample data, and the latest sends. Texts live in
 * messages/fr.json; the layout in src/emails.
 */
export default async function EmailsPage({ searchParams }: { searchParams: Promise<{ modele?: string }> }) {
  const { modele } = await searchParams;
  const samples = sampleEmails(translator());
  const selected = samples.find((s) => s.key === modele) ?? samples[0];
  const [html, logs] = await Promise.all([
    render(selected.email.react),
    prisma.emailLog.findMany({ orderBy: { createdAt: "desc" }, take: 100, include: { order: { select: { reference: true } } } }),
  ]);

  return (
    <>
      <PageHeader
        title="E-mails"
        description={`Modèles envoyés aux clients, aperçus avec des données d'exemple, puis les 100 derniers envois. Transport actuel : ${env().EMAIL_TRANSPORT}, expéditeur ${env().EMAIL_FROM}.`}
      />
      <section className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Modèles" className="flex flex-col border-[0.5px] border-line bg-white">
          {samples.map((s) => (
            <a
              key={s.key}
              href={`/admin/emails?modele=${s.key}`}
              aria-current={s.key === selected.key ? "page" : undefined}
              className={`type-body border-t-[0.5px] border-line px-4 py-3 first:border-t-0 ${s.key === selected.key ? "bg-surface text-ink" : "text-muted hover:bg-surface-2"}`}
            >
              {s.label}
            </a>
          ))}
        </nav>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1 border-[0.5px] border-line bg-white p-4">
            <span className="type-caption text-subtle">Objet</span>
            <span className="type-body text-ink">{selected.email.subject}</span>
            <span className="type-caption text-subtle">
              Modèle <code>{selected.email.template}</code>
              {selected.email.attachments?.length ? ` · pièce jointe : ${selected.email.attachments.map((a) => a.filename).join(", ")}` : ""}
            </span>
          </div>
          <iframe title={`Aperçu : ${selected.label}`} srcDoc={html} sandbox="" className="h-[760px] w-full border-[0.5px] border-line bg-white" />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="type-title text-ink">Derniers envois</h2>
        <Table caption="Derniers e-mails envoyés">
          <thead>
            <tr>
              <Th>Date</Th>
              <Th>Destinataire</Th>
              <Th>Modèle</Th>
              <Th>Objet</Th>
              <Th>Commande</Th>
              <Th>Statut</Th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 && <EmptyRow colSpan={6}>Aucun envoi.</EmptyRow>}
            {logs.map((m) => (
              <tr key={m.id}>
                <Td className="whitespace-nowrap tabular-nums">{dateFormat.format(m.createdAt)}</Td>
                <Td className="break-all">{m.to}</Td>
                <Td className="font-mono text-[12px]">{m.template}</Td>
                <Td>{m.subject}</Td>
                <Td className="font-mono text-[12px]">{m.order?.reference ?? "—"}</Td>
                <Td>
                  <StatusBadge tone={m.status === "failed" ? "danger" : m.status === "sent" ? "success" : "neutral"}>
                    {m.status === "failed" ? "Échec" : m.status === "sent" ? "Envoyé" : "Journalisé (dev)"}
                  </StatusBadge>
                  {m.error && <span className="type-caption block text-danger-fg">{m.error}</span>}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </section>
    </>
  );
}
