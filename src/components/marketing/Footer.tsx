"use client";

import Link from "next/link";
import { Logo } from "./Navbar";
import { useLanguage } from "@/lib/i18n/context";

export function Footer() {
  const { t } = useLanguage();
  const f = t.marketing.footer;
  const n = t.marketing.nav;

  const columns = [
    {
      heading: f.columns.product,
      links: [
        { href: "/product", label: n.product },
        { href: "/how-it-works", label: n.howItWorks },
        { href: "/features", label: n.features },
        { href: "/demo", label: n.demo },
      ],
    },
    {
      heading: f.columns.company,
      links: [
        { href: "/pricing", label: n.pricing },
        { href: "/contact", label: n.contact },
        { href: "/security", label: n.security },
      ],
    },
    {
      heading: f.columns.legal,
      links: [
        { href: "/privacy", label: t.marketing.subpages.privacy.title },
        { href: "/terms", label: t.marketing.subpages.terms.title },
      ],
    },
  ];

  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
              <Logo light />
            </span>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              {f.description}
            </p>
            <p className="mt-6 text-xs text-white/40">
              {f.builtFor}
            </p>
          </div>

          {columns.map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
                {col.heading}
              </h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/70 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {f.copyright}</p>
          <p>{f.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
