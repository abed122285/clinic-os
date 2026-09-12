"use client";

import { ButtonLink } from "@/components/ui/Button";
import { Container, Eyebrow } from "@/components/ui/Layout";
import { HeroWhatsApp } from "@/components/whatsapp/HeroWhatsApp";
import { useLanguage } from "@/lib/i18n/context";

export function Hero() {
  const { t } = useLanguage();
  const h = t.marketing.hero;

  return (
    <div className="relative overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 50% at 72% 8%, rgb(24 169 120 / 0.07), transparent 60%), radial-gradient(50% 42% at 18% 0%, rgb(8 21 34 / 0.05), transparent 60%)",
        }}
      />
      <Container>
        <div className="relative grid items-center gap-14 py-16 md:py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
          <div className="animate-fade-up">
            <Eyebrow>{h.eyebrow}</Eyebrow>
            <h1 className="mt-5 max-w-xl text-balance text-[40px] font-bold leading-[1.08] tracking-tight text-ink sm:text-[52px] xl:text-[64px]">
              {h.title}
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted">
              {h.subtitle}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/contact" size="lg" className="w-full sm:w-auto">
                {h.bookDemo}
              </ButtonLink>
              <ButtonLink
                href="/how-it-works"
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto"
              >
                {h.seeHowItWorks}
              </ButtonLink>
            </div>
            <p className="mt-7 text-sm text-muted">
              {h.regionBadge}
            </p>
          </div>

          <HeroWhatsApp className="mx-auto w-full max-w-[400px]" />
        </div>
      </Container>
    </div>
  );
}
