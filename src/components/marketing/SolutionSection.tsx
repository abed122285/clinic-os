"use client";

import { Check, Sparkles, UsersRound, Inbox, Search, Reply, ListChecks, CalendarPlus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

const stepIcons = [Inbox, Search, Reply, ListChecks, CalendarPlus, UsersRound];

function WorkflowChain({ steps }: { steps: string[] }) {
  return (
    <ol className="mt-14 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
      {steps.map((label, i) => {
        const Icon = stepIcons[i] ?? Inbox;
        return (
          <Reveal key={label} delay={i * 80}>
            <li className="relative text-center">
              {i < steps.length - 1 ? (
                <span
                  aria-hidden
                  className="absolute start-[calc(50%+34px)] top-7 hidden h-px w-[calc(100%-68px)] bg-line lg:block"
                />
              ) : null}
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-line bg-surface shadow-float">
                <Icon size={22} className="text-navy" aria-hidden />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">{label}</p>
            </li>
          </Reveal>
        );
      })}
    </ol>
  );
}

function SplitList({
  title,
  icon: Icon,
  items,
}: {
  title: string;
  icon: LucideIcon;
  items: string[];
}) {
  return (
    <div className="rounded-md border border-line bg-surface p-7 shadow-float md:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-sm bg-navy/5 text-navy">
          <Icon size={19} aria-hidden />
        </span>
        <h4 className="text-lg font-bold text-ink">{title}</h4>
      </div>
      <ul className="mt-6 space-y-3">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-2.5 text-sm text-muted">
            <Check size={15} className="shrink-0 text-success" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SolutionSection() {
  const { t } = useLanguage();
  const s = t.marketing.solution;

  return (
    <>
      <Section tone="surface">
        <SectionHeader
          eyebrow={s.eyebrow}
          title={s.title}
          sub={s.subtitle}
        />
        <WorkflowChain steps={s.workflowSteps} />
      </Section>

      <Section>
        <SectionHeader
          eyebrow={s.humanAiEyebrow}
          title={s.humanAiTitle}
          sub={s.humanAiSubtitle}
        />
        <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
          <Reveal>
            <SplitList title={s.aiTitle} icon={Sparkles} items={s.aiTasks} />
          </Reveal>
          <Reveal delay={120}>
            <SplitList title={s.teamTitle} icon={UsersRound} items={s.teamTasks} />
          </Reveal>
        </div>
      </Section>
    </>
  );
}
