"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useLanguage } from "@/lib/i18n/context";

export function AnalyticsFilters() {
  const router = useRouter();
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const currentRange = searchParams.get("range") ?? "";
  const [from, setFrom] = useState(searchParams.get("from") ?? "");
  const [to, setTo] = useState(searchParams.get("to") ?? "");

  function updateRange(range: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (range) {
      params.set("range", range);
      params.delete("from");
      params.delete("to");
    } else {
      params.delete("range");
    }
    router.push(`?${params.toString()}`);
  }

  function applyCustom() {
    if (!from || !to) return;
    const params = new URLSearchParams(searchParams.toString());
    params.delete("range");
    params.set("from", from);
    params.set("to", to);
    router.push(`?${params.toString()}`);
  }

  function clear() {
    router.push("?");
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1 rounded-full border border-line bg-surface p-1">
        <button
          onClick={() => updateRange("today")}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${currentRange === "today" ? "bg-navy text-white" : "text-muted hover:text-ink"}`}
        >
          {t.analytics.ranges.today}
        </button>
        <button
          onClick={() => updateRange("7d")}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${currentRange === "7d" ? "bg-navy text-white" : "text-muted hover:text-ink"}`}
        >
          {t.analytics.ranges.sevenDays}
        </button>
        <button
          onClick={() => updateRange("30d")}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${currentRange === "30d" ? "bg-navy text-white" : "text-muted hover:text-ink"}`}
        >
          {t.analytics.ranges.thirtyDays}
        </button>
        <button
          onClick={clear}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${!currentRange && !from ? "bg-navy text-white" : "text-muted hover:text-ink"}`}
        >
          {t.analytics.ranges.all}
        </button>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="h-9 rounded-sm border border-line bg-surface px-2 text-xs"
        />
        <span className="text-xs text-muted">→</span>
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="h-9 rounded-sm border border-line bg-surface px-2 text-xs"
        />
        <button
          onClick={applyCustom}
          disabled={!from || !to}
          className="inline-flex h-9 items-center rounded-sm bg-navy px-3 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
        >
          {t.common.filter}
        </button>
      </div>
    </div>
  );
}
