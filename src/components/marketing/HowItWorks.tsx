"use client";

import { ArrowRight } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

export function HowItWorks() {
  const { t } = useLanguage();
  const h = t.marketing.howItWorks;

  return (
    <Section tone="surface">
      <SectionHeader
        eyebrow={h.eyebrow}
        title={h.title}
      />
      <ol className="mt-14 grid gap-6 md:grid-cols-3">
        {h.steps.map((step, i) => (
          <Reveal key={step.num} delay={i * 100}>
            <li className="h-full rounded-md border border-line bg-surface p-7 shadow-float">
              <span className="text-sm font-bold tracking-wider text-success">{step.num}</span>
              <h3 className="mt-3 text-xl font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          </Reveal>
        ))}
      </ol>

      <Reveal delay={200}>
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
          {h.storyChain.map((node, i) => (
            <span key={node} className="flex items-center gap-3">
              <span
                className={`text-xs font-bold tracking-[0.14em] ${
                  i === h.storyChain.length - 1 ? "text-success" : "text-muted"
                }`}
              >
                {node}
              </span>
              {i < h.storyChain.length - 1 ? (
                <ArrowRight size={14} className="text-line rtl:rotate-180" aria-hidden />
              ) : null}
            </span>
          ))}
        </div>
      </Reveal>
    </Section>
  );
}
