import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TwoFactorForm } from "@/components/auth/TwoFactorForm";
import { safeCallbackPath } from "@/server/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth.twoFactor");
  return { title: t("metaTitle"), robots: { index: false } };
}

export default async function TwoFactorPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const callbackUrl = safeCallbackPath((await searchParams).callbackUrl);
  return <TwoFactorForm callbackUrl={callbackUrl} />;
}
