import { cookies } from "next/headers";
import { translations, type Locale, type TranslationDictionary } from "./translations";

export async function getServerLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const val = cookieStore.get("clinic_locale")?.value;
    return val === "ar" ? "ar" : "en";
  } catch {
    return "en";
  }
}

export async function getServerTranslation(): Promise<{
  locale: Locale;
  dir: "rtl" | "ltr";
  isRtl: boolean;
  t: TranslationDictionary;
}> {
  const locale = await getServerLocale();
  return {
    locale,
    dir: locale === "ar" ? "rtl" : "ltr",
    isRtl: locale === "ar",
    t: translations[locale] ?? translations.ar,
  };
}
