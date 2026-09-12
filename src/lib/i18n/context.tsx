"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { translations, type Locale, type TranslationDictionary } from "./translations";

export interface LanguageContextValue {
  locale: Locale;
  dir: "rtl" | "ltr";
  isRtl: boolean;
  setLocale: (newLocale: Locale) => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const COOKIE_NAME = "clinic_locale";

export function LanguageProvider({
  initialLocale = "en",
  children,
}: {
  initialLocale?: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [prevInitial, setPrevInitial] = useState<Locale>(initialLocale);
  const router = useRouter();

  if (initialLocale !== prevInitial) {
    setPrevInitial(initialLocale);
    setLocaleState(initialLocale);
  }

  // Sync client document direction with state
  useEffect(() => {
    const dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale]);

  const setLocale = useCallback(
    (newLocale: Locale) => {
      setLocaleState(newLocale);
      const dir = newLocale === "ar" ? "rtl" : "ltr";
      document.documentElement.lang = newLocale;
      document.documentElement.dir = dir;

      // Persist in cookie for 1 year
      document.cookie = `${COOKIE_NAME}=${newLocale}; path=/; max-age=31536000; SameSite=Lax`;

      // Refresh server components
      router.refresh();
    },
    [router]
  );

  const value: LanguageContextValue = {
    locale,
    dir: locale === "ar" ? "rtl" : "ltr",
    isRtl: locale === "ar",
    setLocale,
    t: translations[locale] ?? translations.ar,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    // Fallback if rendered outside provider
    return {
      locale: "en",
      dir: "ltr",
      isRtl: false,
      setLocale: () => {},
      t: translations.en,
    };
  }
  return ctx;
}
