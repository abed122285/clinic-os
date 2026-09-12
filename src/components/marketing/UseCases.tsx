"use client";

import { Stethoscope, Building2, Network } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

const useCaseIcons = [Stethoscope, Building2, Network];

export function UseCases() {
  const { t } = useLanguage();
  const u = t.marketing.useCases;

  return (
    <Section id="use-cases" className="scroll-mt-20">
      <SectionHeader
        eyebrow={u.eyebrow}
        title={u.title}
        sub={u.subtitle}
      />
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {u.cases.map((useCase, i) => {
          const Icon = useCaseIcons[i] ?? Stethoscope;
          return (
            <Reveal key={useCase.title} delay={i * 100}>
              <div className="group h-full rounded-md border border-line bg-surface p-7 shadow-float transition-shadow duration-200 hover:shadow-lift md:p-8">
                <span className="grid h-11 w-11 place-items-center rounded-sm bg-navy/5 text-navy transition-colors duration-200 group-hover:bg-success/10 group-hover:text-success">
                  <Icon size={20} aria-hidden />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{useCase.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{useCase.body}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
