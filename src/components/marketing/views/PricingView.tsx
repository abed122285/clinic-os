"use client";

import { ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { PageHero } from "@/components/marketing/PageHero";
import { PricingSection } from "@/components/marketing/PricingSection";
import { CTABand } from "@/components/marketing/CTABand";
import { useLanguage } from "@/lib/i18n/context";

export function PricingView() {
  const { t } = useLanguage();
  const p = t.marketing.subpages.pricing;

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          eyebrow={p.eyebrow}
          title={p.title}
          sub={p.sub}
        />

        <div aria-hidden className="h-px bg-line" />

        <div className="bg-background pt-4">
          <PricingSection />
        </div>

        <section className="border-y border-line bg-surface py-10">
          <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 md:px-8">
            {p.assurances.map((item) => (
              <span key={item} className="flex items-center gap-2 text-sm font-medium text-ink">
                <ShieldCheck size={16} className="text-success" aria-hidden />
                {item}
              </span>
            ))}
          </div>
        </section>

        <CTABand
          title={p.ctaTitle}
          sub={p.ctaSub}
          primaryLabel={p.talkToSales}
          secondaryLabel={p.tryDemo}
          secondaryHref="/demo"
        />
      </main>
      <Footer />
    </>
  );
}
