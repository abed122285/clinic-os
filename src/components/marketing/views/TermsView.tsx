"use client";

import Link from "next/link";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { PageHero } from "@/components/marketing/PageHero";
import { Container } from "@/components/ui/Layout";
import { useLanguage } from "@/lib/i18n/context";

export function TermsView() {
  const { t } = useLanguage();
  const tm = t.marketing.subpages.terms;

  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero eyebrow={tm.eyebrow} title={tm.title} />
        <Container>
          <div className="mx-auto max-w-2xl pb-24 pt-4">
            <p className="text-xs text-muted">
              {tm.lastUpdated}
            </p>
            <div className="mt-10 space-y-10">
              {tm.sections.map((section) => (
                <section key={section.title}>
                  <h2 className="text-xl font-semibold text-ink">{section.title}</h2>
                  <p className="mt-3 leading-relaxed text-muted">{section.body}</p>
                </section>
              ))}
              <section>
                <h2 className="text-xl font-semibold text-ink">{tm.contactTitle}</h2>
                <p className="mt-3 leading-relaxed text-muted">
                  {tm.contactBody}{" "}
                  <Link href="/contact" className="font-medium text-ink underline underline-offset-2 hover:text-success">
                    {tm.contactLink}
                  </Link>
                  .
                </p>
              </section>
            </div>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
