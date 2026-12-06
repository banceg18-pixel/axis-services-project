import { PageHeader } from "@/components/admin/AdminShell";
import { SettingsForm } from "@/components/admin/forms/SettingsForm";
import { resolveSettings } from "@/domain/settings";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Paramètres" };

export default async function SettingsPage() {
  const rows = await prisma.setting.findMany();
  const settings = resolveSettings(rows);
  const exampleKeys = rows.filter((r) => r.isExample).map((r) => r.key);
  return (
    <>
      <PageHeader title="Paramètres" description="Règles de prix, cycle de vie des RDP, anti-abus et e-mails. Chaque enregistrement est inscrit au journal d'audit." />
      <SettingsForm key={rows.map((r) => r.updatedAt.getTime()).join("-")} settings={settings} exampleKeys={exampleKeys} />
    </>
  );
}
