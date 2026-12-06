import { createTranslator } from "next-intl";
import fr from "../../messages/fr.json";
import { DEFAULT_LOCALE, type Locale } from "@/domain/localized";

// Translator for code running outside a React request (emails, background
// jobs). Pages and components use next-intl's getTranslations/useTranslations.

const catalogs = { fr } as const;

export function translator(locale: Locale = DEFAULT_LOCALE) {
  const messages = catalogs[locale as keyof typeof catalogs] ?? catalogs.fr;
  return createTranslator({ locale, messages });
}
