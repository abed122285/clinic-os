"use client";

import { Section, SectionHeader } from "@/components/ui/Layout";
import { FAQAccordion } from "./FAQAccordion";
import { useLanguage } from "@/lib/i18n/context";

export function FAQSection() {
  const { t } = useLanguage();
  const f = t.marketing.faqs;

  return (
    <Section tone="surface">
      <SectionHeader
        eyebrow={f.eyebrow}
        title={f.title}
      />
      <div className="mx-auto mt-14 max-w-3xl">
        <FAQAccordion />
      </div>
    </Section>
  );
}
