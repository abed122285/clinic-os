"use client";

import { ButtonLink } from "@/components/ui/Button";
import { Section } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

export function CTABand({
  title,
  sub,
  primaryLabel,
  primaryHref = "/contact",
  secondaryLabel,
  secondaryHref = "/demo",
}: {
  title?: string;
  sub?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}) {
  const { t } = useLanguage();
  const c = t.marketing.ctaBand;

  const resolvedTitle = title ?? c.defaultTitle;
  const resolvedSub = sub ?? c.defaultSub;
  const resolvedPrimary = primaryLabel ?? c.bookDemo;
  const resolvedSecondary = secondaryLabel ?? c.seeInAction;

  return (
    <Section tone="navy" className="!py-24 lg:!py-28">
      <Reveal className="mx-auto max-w-3xl text-center">
        <h2 className="text-balance text-3xl font-bold tracking-tight md:text-5xl md:leading-[1.1]">
          {resolvedTitle}
        </h2>
        <p className="mt-4 text-lg text-white/65">{resolvedSub}</p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink
            href={primaryHref}
            variant="inverse"
            size="lg"
            className="w-full sm:w-auto"
          >
            {resolvedPrimary}
          </ButtonLink>
          <ButtonLink
            href={secondaryHref}
            variant="inverseGhost"
            size="lg"
            className="w-full sm:w-auto"
          >
            {resolvedSecondary}
          </ButtonLink>
        </div>
      </Reveal>
    </Section>
  );
}
