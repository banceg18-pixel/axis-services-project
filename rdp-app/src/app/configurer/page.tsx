import { redirect } from "next/navigation";

// Former entry point of the order flow: kept so that existing links keep working.
export default async function ConfigurerPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") params.set(key, value);
  }
  if (!params.has("offre") && !params.has("config")) params.set("config", "libre");
  redirect(`/commander?${params.toString()}`);
}
