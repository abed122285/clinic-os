"use client";

import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { PageHero } from "@/components/marketing/PageHero";
import { CTABand } from "@/components/marketing/CTABand";
import { Section } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

export function HowItWorksView() {
  const { t } = useLanguage();
  const h = t.marketing.subpages.howItWorks;

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          eyebrow={h.eyebrow}
          title={h.title}
          sub={h.sub}
        />

        <Section>
          <ol className="relative mx-auto max-w-2xl">
            <span
              aria-hidden
              className="absolute bottom-6 start-[19px] top-6 w-px bg-line"
            />
            {h.steps.map((step, i) => (
              <Reveal key={step.num} delay={i * 90}>
                <li className="relative flex gap-6 pb-12 last:pb-0">
                  <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-navy text-sm font-bold text-white">
                    {step.num.replace("0", "")}
                  </span>
                  <div className="pt-1.5">
                    <h2 className="text-xl font-semibold leading-snug text-ink md:text-2xl">
                      {step.title}
                    </h2>
                    <p className="mt-2 max-w-lg leading-relaxed text-muted">{step.body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </Section>

        <Section tone="navy" className="!py-20 lg:!py-24">
          <div className="mx-auto max-w-3xl text-center">
            {h.closing.map((line, i) => (
              <Reveal key={line} delay={i * 120}>
                <p className="text-balance text-3xl font-bold tracking-tight md:text-5xl md:leading-[1.15]">
                  {line}
                </p>
              </Reveal>
            ))}
            <Reveal delay={380}>
              <p className="mt-8 text-white/65">{h.closingPunchline}</p>
            </Reveal>
          </div>
        </Section>

        <CTABand />
      </main>
      <Footer />
    </>
  );
}
