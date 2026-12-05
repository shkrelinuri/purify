import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import { locales } from "@/lib/i18n";

export const localeRouting = {
  locales,
  defaultLocale: "en",
  localePrefix: "as-needed",
} as const;

export type Locale = (typeof locales)[number];

export default getRequestConfig(async ({ locale }: { locale?: string }) => {
  const resolvedLocale = (locale ?? "en") as Locale;
  if (!locales.includes(resolvedLocale)) {
    notFound();
  }

  return {
    locale: resolvedLocale,
    messages: (await import(`@/messages/${resolvedLocale}.json`)).default,
  };
});