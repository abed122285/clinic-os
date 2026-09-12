"use client";

import { ArrowRight, Clock, MessagesSquare, CalendarX2 } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

const problemIcons = [Clock, MessagesSquare, CalendarX2];

export function ProblemSection() {
  const { t } = useLanguage();
  const p = t.marketing.problem;

  return (
    <Section>
      <SectionHeader
        eyebrow={p.eyebrow}
        title={p.title}
        sub={p.subtitle}
      />

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {p.cards.map((problem, i) => {
          const Icon = problemIcons[i] ?? Clock;
          return (
            <Reveal key={problem.title} delay={i * 100}>
              <div className="h-full rounded-md border border-line bg-surface p-7 shadow-float transition-shadow duration-200 hover:shadow-lift">
                <span className="grid h-11 w-11 place-items-center rounded-sm bg-success/10 text-success">
                  <Icon size={20} aria-hidden />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{problem.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{problem.body}</p>
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="mt-16" delay={150}>
        <div className="rounded-md border border-line bg-surface p-6 shadow-float md:p-9">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-4">
            {p.flow.map((node, i) => (
              <span key={node} className="flex items-center gap-3">
                <span
                  className={`rounded-full border px-4 py-2 text-sm font-medium ${
                    i === p.flow.length - 1
                      ? "border-transparent bg-navy text-white"
                      : "border-line bg-background text-muted"
                  }`}
                >
                  {node}
                </span>
                {i < p.flow.length - 1 ? (
                  <ArrowRight size={15} className="hidden text-line sm:block rtl:rotate-180" aria-hidden />
                ) : null}
              </span>
            ))}
          </div>
          <p className="mt-8 text-center text-base font-medium text-ink md:text-lg">
            {p.closing}
          </p>
        </div>
      </Reveal>
    </Section>
  );
}
