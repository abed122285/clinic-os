"use client";

import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { PageHero } from "@/components/marketing/PageHero";
import { ProductShowcase } from "@/components/marketing/ProductShowcase";
import { CTABand } from "@/components/marketing/CTABand";
import { MetricCardRow } from "@/components/marketing/MetricCardRow";
import { Section } from "@/components/ui/Layout";
import { useLanguage } from "@/lib/i18n/context";

export function ProductView() {
  const { t } = useLanguage();
  const pr = t.marketing.subpages.product;

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          eyebrow={pr.eyebrow}
          title={pr.title}
          sub={pr.sub}
        />
        <ProductShowcase />

        {pr.modules.map((module, i) => (
          <Section key={module.num} tone={i % 2 === 0 ? undefined : "surface"}>
            <div className="mx-auto grid max-w-4xl gap-10 md:grid-cols-[80px_minmax(0,1fr)] md:gap-12">
              <span className="text-sm font-bold tracking-widest text-success">
                {module.num}
              </span>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">
                  {module.title}
                </h2>
                <p className="mt-3 max-w-xl text-pretty leading-relaxed text-muted">
                  {module.intro}
                </p>

                {module.items ? (
                  <ul className="mt-6 grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                    {module.items.map((item) => (
                      <li key={item} className="flex items-center gap-2.5 text-sm text-ink">
                        <ArrowRight size={14} className="shrink-0 text-success rtl:rotate-180" aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {module.statusFlow ? (
                  <div className="mt-7 flex flex-wrap gap-x-2 gap-y-2">
                    {module.statusFlow.map((status, si) => (
                      <span key={status} className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            si === module.statusFlow!.length - 1
                              ? "border-transparent bg-success text-white"
                              : "border-line bg-surface text-muted"
                          }`}
                        >
                          {status}
                        </span>
                        {si < module.statusFlow!.length - 1 ? (
                          <ArrowRight size={13} className="text-line rtl:rotate-180" aria-hidden />
                        ) : null}
                      </span>
                    ))}
                  </div>
                ) : null}

                {module.flow ? (
                  <ol className="mt-7 max-w-xs space-y-0">
                    {module.flow.map((node, ni) => (
                      <li key={node}>
                        <div
                          className={`rounded-sm border px-4 py-2.5 text-center text-sm font-medium ${
                            ni === 0 || ni === module.flow!.length - 1
                              ? "border-navy bg-navy text-white"
                              : "border-line bg-surface text-ink"
                          }`}
                        >
                          {node}
                        </div>
                        {ni < module.flow!.length - 1 ? (
                          <div aria-hidden className="mx-auto h-4 w-px bg-line" />
                        ) : null}
                      </li>
                    ))}
                  </ol>
                ) : null}

                {module.note ? (
                  <p className="mt-4 text-xs font-medium text-muted">{module.note}</p>
                ) : null}

                {module.quote ? (
                  <blockquote className="mt-6 rounded-md border-s-4 border-success bg-surface p-5 text-base font-medium leading-relaxed text-ink shadow-float">
                    “{module.quote}”
                  </blockquote>
                ) : null}

                {module.metrics ? <MetricCardRow /> : null}
              </div>
            </div>
          </Section>
        ))}

        <CTABand />
      </main>
      <Footer />
    </>
  );
}
