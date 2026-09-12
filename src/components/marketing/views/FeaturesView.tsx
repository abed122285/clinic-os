"use client";

import { MessageCircle, UserCheck, CalendarCheck2, UsersRound, BarChart3 } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { PageHero } from "@/components/marketing/PageHero";
import { CTABand } from "@/components/marketing/CTABand";
import { Section } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

const systemIcons = [MessageCircle, UserCheck, CalendarCheck2, UsersRound, BarChart3];

export function FeaturesView() {
  const { t } = useLanguage();
  const f = t.marketing.subpages.features;

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          eyebrow={f.eyebrow}
          title={f.title}
          sub={f.sub}
        />

        {f.systems.map((system, i) => {
          const Icon = systemIcons[i] ?? MessageCircle;
          return (
            <Section key={system.title} tone={i % 2 === 0 ? undefined : "surface"} className="!py-16 lg:!py-20">
              <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:items-start md:gap-14">
                <Reveal>
                  <span className="grid h-12 w-12 place-items-center rounded-sm bg-success/10 text-success">
                    <Icon size={22} aria-hidden />
                  </span>
                  <h2 className="mt-5 text-2xl font-bold tracking-tight text-ink md:text-3xl">
                    {system.title}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-muted">
                    {system.systemNumber}
                  </p>
                </Reveal>
                <Reveal delay={120}>
                  <ul className="grid gap-x-8 gap-y-3 rounded-md border border-line bg-surface p-6 shadow-float sm:grid-cols-2 md:p-7">
                    {system.points.map((point) => (
                      <li key={point} className="flex items-center gap-2.5 text-sm font-medium text-ink">
                        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-success" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </Section>
          );
        })}

        <CTABand
          title={f.ctaTitle}
          sub={f.ctaSub}
        />
      </main>
      <Footer />
    </>
  );
}
