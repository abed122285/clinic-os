"use client";

import { useLanguage } from "@/lib/i18n/context";

export function MetricCardRow() {
  const { t } = useLanguage();
  const metrics = t.marketing.dashboardPreview.metrics;

  return (
    <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {metrics.slice(0, 4).map((metric) => (
        <div
          key={metric.label}
          className="rounded-sm border border-line bg-surface p-4 shadow-float"
        >
          <p className="text-2xl font-bold tracking-tight text-ink">{metric.value}</p>
          <p className="mt-1 text-xs font-medium text-muted">{metric.label}</p>
        </div>
      ))}
    </div>
  );
}
