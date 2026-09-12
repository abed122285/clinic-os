"use client";

import { Check } from "lucide-react";
import { Section } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { Eyebrow } from "@/components/ui/Layout";
import { HeroWhatsApp } from "@/components/whatsapp/HeroWhatsApp";
import { useLanguage } from "@/lib/i18n/context";

export function ProductShowcase() {
  const { t } = useLanguage();
  const p = t.marketing.productShowcase;

  return (
    <Section tone="surface">
      <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <Eyebrow>{p.eyebrow}</Eyebrow>
          <h2 className="mt-4 text-balance text-3xl font-bold tracking-tight text-ink md:text-[44px] md:leading-[1.12]">
            {p.title}
          </h2>
          <p className="mt-5 max-w-lg text-pretty text-lg leading-relaxed text-muted">
            {p.subtitle}
          </p>
          <ul className="mt-8 space-y-3.5">
            {p.points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-base font-medium text-ink">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-success/10 text-success">
                  <Check size={13} aria-hidden />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={150}>
          <HeroWhatsApp className="mx-auto w-full max-w-[400px]" />
        </Reveal>
      </div>
    </Section>
  );
}
