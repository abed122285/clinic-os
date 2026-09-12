"use client";

import { Lock, KeyRound, Server, UserCheck, History } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { PageHero } from "@/components/marketing/PageHero";
import { CTABand } from "@/components/marketing/CTABand";
import { Section } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

const practiceIcons = [Lock, KeyRound, Server, UserCheck, History];

export function SecurityView() {
  const { t } = useLanguage();
  const s = t.marketing.subpages.security;

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          eyebrow={s.eyebrow}
          title={s.title}
          sub={s.sub}
        />

        <Section className="!pt-16">
          <div className="mx-auto max-w-3xl rounded-md border border-line bg-surface p-6 text-sm leading-relaxed text-muted shadow-float md:p-7">
            {s.baselineNote}
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {s.practices.map((practice, i) => {
              const Icon = practiceIcons[i] ?? Lock;
              return (
                <Reveal key={practice.title} delay={i * 80}>
                  <div className="h-full rounded-md border border-line bg-surface p-6 shadow-float">
                    <span className="grid h-10 w-10 place-items-center rounded-sm bg-navy/5 text-navy">
                      <Icon size={18} aria-hidden />
                    </span>
                    <h2 className="mt-4 text-base font-semibold text-ink">{practice.title}</h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{practice.body}</p>
                  </div>
                </Reveal>
              );
            })}

            <Reveal delay={400}>
              <div className="flex h-full flex-col justify-between rounded-md border border-navy bg-navy p-6 text-white shadow-float">
                <div>
                  <h2 className="text-base font-semibold">{s.certificationsTitle}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-white/65">
                    {s.certificationsBody}
                  </p>
                </div>
                <p className="mt-6 text-xs font-medium uppercase tracking-[0.14em] text-white/40">
                  {s.honestyByDefault}
                </p>
              </div>
            </Reveal>
          </div>
        </Section>

        <CTABand
          title={s.ctaTitle}
          sub={s.ctaSub}
          primaryLabel={s.contactUs}
          secondaryLabel={s.seeProduct}
          secondaryHref="/product"
        />
      </main>
      <Footer />
    </>
  );
}
