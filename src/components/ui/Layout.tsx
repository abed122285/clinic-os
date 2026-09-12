import type { ReactNode } from "react";

export function Container({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`mx-auto w-full max-w-[1280px] px-5 md:px-8 ${className ?? ""}`}>
      {children}
    </div>
  );
}

export function Section({
  id,
  tone = "default",
  className,
  children,
}: {
  id?: string;
  tone?: "default" | "surface" | "navy";
  className?: string;
  children: ReactNode;
}) {
  const tones = {
    default: "bg-background",
    surface: "bg-surface border-y border-line",
    navy: "bg-navy text-white",
  } as const;
  return (
    <section id={id} className={`${tones[tone]} py-24 lg:py-32 ${className ?? ""}`}>
      <Container>{children}</Container>
    </section>
  );
}

export function Eyebrow({
  children,
  light = false,
  center = false,
}: {
  children: ReactNode;
  light?: boolean;
  center?: boolean;
}) {
  return (
    <p
      className={`flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] ${
        light ? "text-white/60" : "text-muted"
      } ${center ? "justify-center" : ""}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden />
      {children}
    </p>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  sub,
  light = false,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  light?: boolean;
}) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <Eyebrow center light={light}>
        {eyebrow}
      </Eyebrow>
      <h2
        className={`mt-4 text-balance text-3xl font-bold tracking-tight md:text-[44px] md:leading-[1.12] ${
          light ? "text-white" : "text-ink"
        }`}
      >
        {title}
      </h2>
      {sub ? (
        <p className={`mt-4 text-pretty text-lg ${light ? "text-white/70" : "text-muted"}`}>
          {sub}
        </p>
      ) : null}
    </div>
  );
}
