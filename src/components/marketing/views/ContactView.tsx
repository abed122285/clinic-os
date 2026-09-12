"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { PageHero } from "@/components/marketing/PageHero";
import { Container } from "@/components/ui/Layout";
import { ContactForm } from "@/components/marketing/ContactForm";
import { useLanguage } from "@/lib/i18n/context";

export function ContactView() {
  const { t } = useLanguage();
  const c = t.marketing.subpages.contact;

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          eyebrow={c.eyebrow}
          title={c.title}
          sub={c.sub}
        />

        <Container>
          <div className="grid gap-10 pb-24 pt-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-16">
            <ContactForm />

            <aside className="space-y-6">
              <div className="rounded-md border border-line bg-surface p-6 shadow-float">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Clock size={16} className="text-success" aria-hidden />
                  {c.fastResponse}
                </span>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {c.fastResponseSub}
                </p>
              </div>
              <div className="rounded-md border border-line bg-surface p-6 shadow-float">
                <h3 className="text-sm font-semibold text-ink">{c.whatHappensNext}</h3>
                <ol className="mt-4 space-y-3">
                  {c.steps.map((step, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-muted">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-navy/5 text-[11px] font-bold text-navy">
                        {i + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
              <p className="px-1 text-xs leading-relaxed text-muted">
                {c.privacyNotice}{" "}
                <Link href="/privacy" className="font-medium text-ink underline underline-offset-2 hover:text-success">
                  {c.privacyLink}
                </Link>{" "}
                {c.andWord}{" "}
                <Link href="/security" className="font-medium text-ink underline underline-offset-2 hover:text-success">
                  {c.securityLink}
                </Link>
                .
              </p>
            </aside>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
