import type { LucideIcon } from "lucide-react";

export function MetricCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
}) {
  return (
    <div className="rounded-md border border-line bg-surface p-5 shadow-float">
      {Icon ? (
        <span className="grid h-8 w-8 place-items-center rounded-sm bg-navy/5 text-navy">
          <Icon size={15} aria-hidden />
        </span>
      ) : null}
      <p className={`${Icon ? "mt-3" : ""} text-3xl font-bold tracking-tight text-ink`}>
        {value}
      </p>
      <p className="mt-1 text-xs font-medium text-muted">{label}</p>
    </div>
  );
}

export function SectionCard({
  title,
  children,
  className,
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-md border border-line bg-surface p-5 shadow-float md:p-6 ${className ?? ""}`}
    >
      {title ? <h2 className="text-base font-semibold text-ink">{title}</h2> : null}
      {children}
    </section>
  );
}
