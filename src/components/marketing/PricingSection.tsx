"use client";

import { Check } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Section, SectionHeader } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

export function PricingSection() {
  const { t } = useLanguage();
  const pr = t.marketing.pricing;

  return (
    <Section id="pricing" className="scroll-mt-20">
      <SectionHeader
        eyebrow={pr.eyebrow}
        title={pr.title}
        sub={pr.subtitle}
      />

      <div className="mx-auto mt-16 grid max-w-5xl items-stretch gap-6 lg:grid-cols-3">
        {pr.tiers.map((tier, i) => {
          const featured = Boolean(tier.popular);
          const card = (
            <div
              className={`relative flex h-full flex-col rounded-md p-8 ${
                featured
                  ? "border border-navy bg-navy text-white shadow-lift"
                  : "border border-line bg-surface shadow-float"
              }`}
            >
              {featured ? (
                <Badge
                  tone="success"
                  className="absolute -top-3 left-1/2 -translate-x-1/2 bg-success uppercase tracking-[0.14em] text-white"
                >
                  {pr.mostPopular}
                </Badge>
              ) : null}

              <h3 className="text-lg font-semibold">{tier.name}</h3>
              <p className={`mt-1 text-sm ${featured ? "text-white/60" : "text-muted"}`}>
                {tier.desc}
              </p>

              <p className="mt-7 flex items-baseline gap-1.5">
                <span className="text-4xl font-bold tracking-tight">
                  {tier.price ?? pr.custom}
                </span>
                {tier.price ? (
                  <span className={`text-sm ${featured ? "text-white/60" : "text-muted"}`}>
                    {tier.suffix}
                  </span>
                ) : null}
              </p>

              <ul className="mt-7 space-y-3 border-t pt-6"
                style={{ borderColor: featured ? "rgb(255 255 255 / 0.12)" : undefined }}
              >
                <li className="flex items-center gap-2.5 text-sm">
                  <Check size={15} className={featured ? "text-white/70" : "text-success"} aria-hidden />
                  {pr.features.humanHandoff}
                </li>
                <li className="flex items-center gap-2.5 text-sm">
                  <Check size={15} className={featured ? "text-white/70" : "text-success"} aria-hidden />
                  {pr.features.secureData}
                </li>
                <li className="flex items-center gap-2.5 text-sm">
                  <Check size={15} className={featured ? "text-white/70" : "text-success"} aria-hidden />
                  {pr.features.roleBased}
                </li>
              </ul>

              <div className="mt-auto pt-8">
                <ButtonLink
                  href="/contact"
                  variant={featured ? "inverse" : "secondary"}
                  className="w-full"
                >
                  {tier.cta}
                </ButtonLink>
              </div>
            </div>
          );

          return (
            <Reveal key={tier.name} delay={i * 100}>
              {card}
            </Reveal>
          );
        })}
      </div>

      <p className="mx-auto mt-10 max-w-xl text-center text-xs leading-relaxed text-muted">
        {pr.disclaimer}
      </p>
    </Section>
  );
}
