import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Lock } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
  tone = "default",
  compact = false,
}: {
  icon?: LucideIcon;
  title: string;
  body?: string;
  action?: { label: string; href: string };
  tone?: "default" | "restricted";
  compact?: boolean;
}) {
  const ResolvedIcon = tone === "restricted" ? Lock : Icon;
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-md border border-line bg-surface text-center shadow-float ${
        compact ? "px-6 py-10" : "px-6 py-16"
      }`}
    >
      {ResolvedIcon ? (
        <span
          className={`grid h-11 w-11 place-items-center rounded-full ${
            tone === "restricted" ? "bg-navy/5 text-navy" : "bg-success/10 text-success"
          }`}
        >
          <ResolvedIcon size={19} aria-hidden />
        </span>
      ) : null}
      <h2 className="mt-4 text-base font-semibold text-ink">{title}</h2>
      {body ? (
        <p className={`mt-1.5 max-w-md text-sm leading-relaxed text-muted ${action ? "" : ""}`}>
          {body}
        </p>
      ) : null}
      {action ? (
        <Link
          href={action.href}
          className="mt-5 inline-flex h-10 items-center rounded-sm border border-line px-4 text-sm font-semibold text-ink transition-colors hover:bg-background"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
