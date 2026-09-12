"use client";

import { Zap, ListChecks, CalendarCheck2, UsersRound } from "lucide-react";
import { Section, SectionHeader } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

const featureIcons = [Zap, ListChecks, CalendarCheck2, UsersRound];

export function FeatureCards() {
  const { t } = useLanguage();
  const f = t.marketing.featureCards;

  return (
    <Section>
      <SectionHeader
        eyebrow={f.eyebrow}
        title={f.title}
        sub={f.subtitle}
      />
      <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {f.cards.map((card, i) => {
          const Icon = featureIcons[i] ?? Zap;
          return (
            <Reveal key={card.title} delay={i * 90}>
              <div className="h-full rounded-md border border-line bg-surface p-7 shadow-float transition-shadow duration-200 hover:shadow-lift">
                <span className="grid h-11 w-11 place-items-center rounded-sm bg-success/10 text-success">
                  <Icon size={20} aria-hidden />
                </span>
                <h3 className="mt-5 text-lg font-semibold leading-snug text-ink">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{card.body}</p>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
