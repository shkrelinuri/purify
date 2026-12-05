"use client";

import { NextIntlClientProvider } from "next-intl";
import { useEffect, useState } from "react";
import { locales, defaultLocale } from "@/lib/i18n";

function detectLocale(): typeof defaultLocale {
  if (typeof window === "undefined") return defaultLocale;
  const stored = localStorage.getItem("purity-locale");
  if (stored && locales.includes(stored as typeof defaultLocale)) {
    return stored as typeof defaultLocale;
  }
  const browserLang = navigator.language.split("-")[0];
  if (locales.includes(browserLang as typeof defaultLocale)) {
    return browserLang as typeof defaultLocale;
  }
  return defaultLocale;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<typeof defaultLocale>(detectLocale);

  useEffect(() => {
    if (locale !== defaultLocale) {
      localStorage.setItem("purity-locale", locale);
    }
  }, [locale]);

  return (
    <NextIntlClientProvider locale={locale}>
      {children}
    </NextIntlClientProvider>
  );
}