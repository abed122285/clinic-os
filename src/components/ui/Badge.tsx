import type { ReactNode } from "react";

export function Badge({
  children,
  tone = "default",
  className,
}: {
  children: ReactNode;
  tone?: "default" | "success" | "navy" | "live";
  className?: string;
}) {
  const tones = {
    default: "border-line bg-surface text-muted",
    success: "border-success/25 bg-success/10 text-success",
    navy: "bg-navy text-white border-transparent",
    live: "border-transparent bg-navy text-white",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${tones[tone]} ${className ?? ""}`}
    >
      {tone === "live" ? (
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
        </span>
      ) : null}
      {children}
    </span>
  );
}
