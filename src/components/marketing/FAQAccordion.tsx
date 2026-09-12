"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { t } = useLanguage();
  const items = t.marketing.faqs.items;

  return (
    <div className="divide-y divide-line rounded-md border border-line bg-surface shadow-float">
      {items.map((faq, i) => {
        const open = openIndex === i;
        return (
          <div key={faq.q}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`faq-panel-${i}`}
              id={`faq-button-${i}`}
              onClick={() => setOpenIndex(open ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start"
            >
              <span className="text-base font-medium text-ink">{faq.q}</span>
              <ChevronDown
                size={18}
                aria-hidden
                className={`shrink-0 text-muted transition-transform duration-200 ${
                  open ? "rotate-180" : ""
                }`}
              />
            </button>
            {open ? (
              <div
                id={`faq-panel-${i}`}
                role="region"
                aria-labelledby={`faq-button-${i}`}
                className="px-6 pb-6"
              >
                <p className="max-w-2xl text-sm leading-relaxed text-muted">{faq.a}</p>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
