"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ClinicOSLogo } from "@/components/brand/ClinicOSLogo";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { useLanguage } from "@/lib/i18n/context";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  const m = t.marketing.nav;

  const links = [
    { href: "/product", label: m.product },
    { href: "/#use-cases", label: m.solutions },
    { href: "/how-it-works", label: m.howItWorks },
    { href: "/pricing", label: m.pricing },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-background/90 backdrop-blur-md">
      <nav aria-label="Main navigation">
        <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between px-5 md:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            onClick={() => setOpen(false)}
          >
            <ClinicOSLogo variant="horizontal" size={32} />
          </Link>

          <ul className="hidden items-center gap-7 md:flex">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm font-medium text-muted transition-colors hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-3 md:flex">
            <LanguageSelector variant="compact" />
            <Link
              href="/login"
              className="text-sm font-semibold text-ink transition-colors hover:text-teal px-3 py-2"
            >
              {m.signIn}
            </Link>
            <Link
              href="/register"
              className="inline-flex h-10 items-center justify-center rounded-sm bg-[#0A3B66] px-4 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:bg-[#082E50] hover:shadow-lift"
            >
              {m.getStarted}
            </Link>
          </div>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-sm text-ink md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {open ? (
          <div id="mobile-nav" className="border-t border-line bg-background md:hidden">
            <div className="mx-auto w-full max-w-[1280px] px-5 py-3">
              <div className="flex items-center justify-between py-2 border-b border-line">
                <span className="text-xs font-semibold uppercase text-muted">{m.language}</span>
                <LanguageSelector variant="compact" />
              </div>
              <ul>
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="block border-b border-line/60 py-3 text-base font-medium text-ink"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="flex h-11 items-center justify-center rounded-sm bg-[#0A3B66] font-semibold text-white"
                >
                  {m.getStarted}
                </Link>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex h-11 items-center justify-center rounded-sm border border-line bg-surface font-semibold text-ink"
                >
                  {m.signIn}
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </nav>
    </header>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return <ClinicOSLogo variant="horizontal" light={light} size={28} />;
}
