"use client";

import { useLanguage } from "@/lib/i18n/context";

export function LanguageSelector({
  className = "",
}: {
  variant?: "segmented" | "compact" | "full" | "minimal";
  className?: string;
}) {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language selection"
      className={`inline-flex items-center rounded-md border border-line bg-surface p-0.5 text-xs shadow-2xs ${className}`}
    >
      <button
        type="button"
        onClick={() => setLocale("ar")}
        aria-pressed={locale === "ar"}
        className={`rounded-sm px-2.5 py-1 font-medium transition-all ${
          locale === "ar"
            ? "bg-[#0A3B66] text-white shadow-xs font-semibold"
            : "text-muted hover:text-ink hover:bg-slate-100"
        }`}
      >
        العربية
      </button>
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        className={`rounded-sm px-2.5 py-1 font-medium transition-all ${
          locale === "en"
            ? "bg-[#0A3B66] text-white shadow-xs font-semibold"
            : "text-muted hover:text-ink hover:bg-slate-100"
        }`}
      >
        English
      </button>
    </div>
  );
}
