"use client";

import { ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export function TrustStrip() {
  const { t } = useLanguage();
  const tr = t.marketing.trust;
  const items = [
    tr.roleBasedAccess,
    tr.secureDataHandling,
    tr.humanOversight,
    tr.controlledIntegrations,
    tr.auditReady,
  ];

  return (
    <section aria-label="Trust" className="border-y border-line bg-surface">
      <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-6 md:px-8">
        {items.map((item) => (
          <span
            key={item}
            className="flex items-center gap-2 text-sm font-medium text-ink"
          >
            <ShieldCheck size={17} className="shrink-0 text-success" aria-hidden />
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}
