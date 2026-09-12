"use client";

import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { PageHero } from "@/components/marketing/PageHero";
import { CTABand } from "@/components/marketing/CTABand";
import { Section } from "@/components/ui/Layout";
import { DemoConversation } from "@/components/whatsapp/DemoConversation";
import { useLanguage } from "@/lib/i18n/context";

export function DemoView() {
  const { t } = useLanguage();
  const d = t.marketing.subpages.demo;

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          eyebrow={d.eyebrow}
          title={d.title}
          sub={d.sub}
        />

        <Section className="!py-16 lg:!py-20">
          <div
            aria-label="Demo conversation stages"
            className="mx-auto mb-12 flex max-w-4xl flex-wrap items-center justify-center gap-x-2 gap-y-2"
          >
            {d.stages.map((stage, i) => (
              <span key={stage} className="flex items-center gap-2">
                <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
                  {stage}
                </span>
                {i < d.stages.length - 1 ? (
                  <ArrowRight size={13} className="text-line rtl:rotate-180" aria-hidden />
                ) : null}
              </span>
            ))}
          </div>

          <DemoConversation />
        </Section>

        <CTABand
          title={d.ctaTitle}
          sub={d.ctaSub}
        />
      </main>
      <Footer />
    </>
  );
}
