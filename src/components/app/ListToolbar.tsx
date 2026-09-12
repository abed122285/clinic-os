"use client";

import { Search } from "lucide-react";
import type { ReactNode } from "react";

export interface ToolbarFilter {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

export function ListToolbar({
  searchPlaceholder,
  searchValue,
  onSearch,
  filters,
  action,
}: {
  searchPlaceholder: string;
  searchValue: string;
  onSearch: (value: string) => void;
  filters: ToolbarFilter[];
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      <label className="relative block flex-1 md:max-w-xs">
        <span className="sr-only">{searchPlaceholder}</span>
        <Search
          size={15}
          aria-hidden
          className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="search"
          value={searchValue}
          onChange={(event) => onSearch(event.target.value)}
          placeholder={searchPlaceholder}
          className="h-11 w-full rounded-sm border border-line bg-surface ps-10 pe-4 text-sm text-ink placeholder:text-muted/60 transition-colors focus:border-success focus:outline-none"
        />
      </label>

      {filters.map((filter) => (
        <label key={filter.label} className="flex items-center gap-2 text-sm">
          <span className="sr-only">{filter.label}</span>
          <select
            aria-label={filter.label}
            value={filter.value}
            onChange={(event) => filter.onChange(event.target.value)}
            className="h-11 rounded-sm border border-line bg-surface px-3 text-sm font-medium capitalize text-ink transition-colors focus:border-success focus:outline-none"
          >
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      ))}

      {action ? <div className="md:ms-auto">{action}</div> : null}
    </div>
  );
}

import { useLanguage } from "@/lib/i18n/context";

export function StatusBadge({ status }: { status: string }) {
  const { t } = useLanguage();
  const lower = status.toLowerCase();
  const label =
    lower === "active"
      ? t.common.active
      : lower === "draft"
        ? t.common.draft
        : lower === "archived"
          ? t.common.archived
          : status;
  const tone =
    status === "active"
      ? "border-success/25 bg-success/10 text-success"
      : status === "draft"
        ? "border-line bg-background text-muted"
        : "border-line bg-background text-muted line-through decoration-muted/40";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize tracking-wide ${tone}`}
    >
      {label}
    </span>
  );
}

export function Notice({ message, tone }: { message: string; tone: "success" | "error" }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-sm border px-4 py-3 text-sm ${
        tone === "error"
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-success/25 bg-success/10 text-success"
      }`}
    >
      {message}
    </p>
  );
}
