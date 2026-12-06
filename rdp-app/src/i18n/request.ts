import { getRequestConfig } from "next-intl/server";
import { DEFAULT_LOCALE } from "@/domain/localized";

// Single locale for now (French). English will add a locale segment and
// messages/en.json without changing the components.
export default getRequestConfig(async () => {
  const locale = DEFAULT_LOCALE;
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
    timeZone: "Europe/Paris",
  };
});
