import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { RebootButton, RevealPassword } from "@/components/account/AccountForms";
import { CopyButton } from "@/components/account/CopyButton";
import { Countdown } from "@/components/account/Countdown";
import { Button } from "@/components/ui/Button";
import { Flag } from "@/components/ui/Flag";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { canRenew, canUseAccess, CUSTOMER_TONE, customerStatus } from "@/domain/customer-status";
import { deletionDate } from "@/domain/lifecycle";
import { localize } from "@/domain/localized";
import { customerOrder } from "@/server/account/queries";
import { currentTime } from "@/server/clock";
import { requireUser } from "@/server/session";
import { getSettings } from "@/server/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ reference: string }> }): Promise<Metadata> {
  const { reference } = await params;
  const t = await getTranslations("space.server");
  return { title: t("metaTitle", { name: reference }), robots: { index: false } };
}

const longDate = (d: Date) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" }).format(d);
const linkClass = "type-caption-regular text-navy underline underline-offset-2 hover:text-badge";

function Row({ label, children, testId }: { label: string; children: React.ReactNode; testId?: string }) {
  return (
    <div className="flex flex-col gap-1 border-t-[0.5px] border-line py-3 first:border-t-0 md:flex-row md:items-center md:justify-between md:gap-6">
      <dt className="type-body text-subtle">{label}</dt>
      <dd className="type-body text-ink md:text-right" data-testid={testId}>
        {children}
      </dd>
    </div>
  );
}

/** One RDP: access (copy, reveal, .rdp file), server details, renewal, reboot, support. */
export default async function RdpPage({ params, searchParams }: { params: Promise<{ reference: string }>; searchParams: Promise<{ renouvellement?: string }> }) {
  const { reference } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/espace/rdp/${reference}`);
  const order = await customerOrder(user.id, reference);
  if (!order) notFound();
  const [t, ts, settings, now] = await Promise.all([getTranslations("space.server"), getTranslations("space.status"), getSettings(), currentTime()]);

  const status = customerStatus(order.status);
  const server = order.servers[0] ?? null;
  const disputed = order.payments.length > 0;
  const access = canUseAccess(order.status) && server?.status === "ready" && server.ipv4;
  const renewable = canRenew(order.status, disputed) && Boolean(server);
  const expiresAt = server?.expiresAt ?? order.expiresAt;
  const expiringSoon = order.status === "active" && expiresAt && expiresAt.getTime() - now.getTime() < 7 * 86_400_000;
  const suspendedForExpiry = order.status === "suspended" && expiresAt && expiresAt.getTime() <= now.getTime();
  const title = server?.hostname ?? order.serverName ?? order.reference;

  return (
    <>
      <div className="flex flex-col gap-3">
        <Link href="/espace" className={linkClass}>
          ← {t("back")}
        </Link>
        <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="type-heading break-all text-ink">{title}</h1>
            <p className="type-label text-subtle">{t("reference", { reference: order.reference })}</p>
          </div>
          <StatusBadge tone={CUSTOMER_TONE[status]} className="self-start md:self-auto">
            {ts(status)}
          </StatusBadge>
        </header>
      </div>

      {sp.renouvellement === "retour" && <Notice tone="info" title={t("renewedTitle")}>{t("renewedBody")}</Notice>}
      {status === "delivering" && (
        <Notice tone="info" title={t("deliveringTitle")}>
          <p>{t("deliveringBody")}</p>
          <Link href={`/commande/${order.reference}`} className="underline underline-offset-2">
            {order.reference}
          </Link>
        </Notice>
      )}
      {order.status === "suspended" && expiresAt && (
        <Notice tone="warning" title={t("suspendedTitle")}>
          {suspendedForExpiry && !disputed
            ? t("suspendedBody", { date: longDate(expiresAt), deleteDate: longDate(deletionDate(expiresAt, settings["lifecycle.gracePeriodDays"])) })
            : t("suspendedByUsBody")}
        </Notice>
      )}
      {expiringSoon && expiresAt && <Notice tone="info" title={t("expiringTitle")}>{t("expiringBody", { date: longDate(expiresAt) })}</Notice>}
      {order.status === "deleted" && <Notice tone="info" title={t("deletedTitle")}>{t("deletedBody")}</Notice>}

      {access && server && (
        <section className="flex flex-col gap-2 border-[0.5px] border-line bg-white p-6" aria-labelledby="access-title">
          <h2 id="access-title" className="type-title text-ink">
            {t("access")}
          </h2>
          <dl className="flex flex-col">
            <Row label={t("address")} testId="rdp-ip">
              <span className="flex flex-wrap items-center gap-x-4 md:justify-end">
                <code className="font-mono text-[14px]">{server.ipv4}</code>
                <CopyButton value={server.ipv4 as string} label={t("copy")} copiedLabel={t("copied")} />
              </span>
            </Row>
            <Row label={t("port")}>
              <code className="font-mono text-[14px]">{server.rdpPort}</code>
            </Row>
            <Row label={t("username")}>
              <span className="flex flex-wrap items-center gap-x-4 md:justify-end">
                <code className="font-mono text-[14px]">{server.username}</code>
                <CopyButton value={server.username ?? ""} label={t("copy")} copiedLabel={t("copied")} />
              </span>
            </Row>
            <Row label={t("password")}>
              <RevealPassword reference={order.reference} />
            </Row>
          </dl>
          <p className="type-caption text-subtle">{t("passwordTip")}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-2">
            <Button href={`/espace/rdp/${order.reference}/fichier-rdp`} variant="primary" size="small">
              {t("download")}
            </Button>
            <CopyButton
              value={`${server.ipv4}${server.rdpPort === 3389 ? "" : `:${server.rdpPort}`}\n${server.username ?? ""}`}
              label={t("copyAll")}
              copiedLabel={t("copied")}
            />
            <Link href="/guide" className={linkClass}>
              {t("guide")}
            </Link>
          </div>
        </section>
      )}

      <section className="flex flex-col gap-2 border-[0.5px] border-line bg-surface p-6">
        <h2 className="type-title text-ink">{t("details")}</h2>
        <dl className="flex flex-col">
          <Row label={t("configuration")}>
            {server ? `${server.vcpu} vCPU · ${server.ramGb} Go · ${server.diskGb} Go` : `${order.vcpu} vCPU · ${order.ramGb} Go · ${order.diskGb} Go`}
          </Row>
          <Row label={t("windows")}>Windows Server {server?.windowsVersion ?? order.windowsVersion}</Row>
          <Row label={t("city")}>
            <Flag countryCode={order.location.countryCode} className="mr-1.5" />
            {localize(order.location.city)}
          </Row>
          {server?.readyAt && <Row label={t("readyAt")}>{longDate(server.readyAt)}</Row>}
          {expiresAt && (
            <Row label={t("expiresAt")} testId="rdp-expires">
              <span className="flex flex-col md:items-end">
                <span>{longDate(expiresAt)}</span>
                {(order.status === "active" || order.status === "suspended") && (
                  <span className="type-caption text-subtle">
                    <Countdown expiresAt={expiresAt.toISOString()} nowMs={now.getTime()} />
                  </span>
                )}
              </span>
            </Row>
          )}
        </dl>
      </section>

      {(renewable || access) && (
        <section className="flex flex-col gap-4 border-[0.5px] border-line bg-white p-6">
          <h2 className="type-title text-ink">{t("actions")}</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {renewable && (
              <Button href={`/espace/rdp/${order.reference}/renouveler`} variant="primary" size="small" className="h-[50px]">
                {t("renew")}
              </Button>
            )}
            {access && <RebootButton reference={order.reference} />}
            <Button href={`/espace/support?rdp=${order.reference}`} variant="secondary" size="small" className="h-[50px]">
              {t("support")}
            </Button>
          </div>
        </section>
      )}
    </>
  );
}
