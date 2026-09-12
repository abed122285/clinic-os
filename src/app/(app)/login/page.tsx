import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/server/auth/session";
import { LoginForm } from "./LoginForm";
import { ClinicOSLogo } from "@/components/brand/ClinicOSLogo";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Sign in · ClinicOS",
  description: "Sign in to your ClinicOS clinic workspace.",
  robots: { index: false, follow: false },
};

function sanitizeNext(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  if (value.includes("\n") || value.includes("\r")) return null;
  return value;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; email?: string }>;
}) {
  const { t, isRtl } = await getServerTranslation();
  const session = await getSession();
  if (session) redirect("/app");

  const params = await searchParams;
  const initialNext = sanitizeNext(params.next) ?? "/app";
  const initialEmail = typeof params.email === "string" ? params.email.trim().toLowerCase() : "";

  return (
    <main id="main" className="grid min-h-svh lg:grid-cols-2">
      {/* Brand Hero Left Pane (visible on large screens) */}
      <div className="hidden flex-col justify-between bg-[#0A3B66] p-10 text-white xl:p-14 lg:flex">
        <div className="flex items-center justify-between">
          <ClinicOSLogo variant="horizontal" light size={36} />
          <LanguageSelector className="bg-white/10 text-white border-white/20" />
        </div>

        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-light/30 bg-teal/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-light">
            <span>Healthcare SaaS</span>
            <span className="h-1 w-1 rounded-full bg-teal-light" />
            <span>AI Receptionist</span>
          </div>

          <h2 className="max-w-md text-balance text-3xl font-bold leading-[1.2] tracking-tight md:text-4xl text-white">
            {isRtl ? "إدارة عيادتك بذكاء." : "Intelligent Clinic Operations."}
          </h2>
          <p className="mt-3 max-w-md text-base leading-relaxed text-white/80">
            {t.brand.smarterCare}
          </p>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
            {isRtl
              ? "حوّل استفسارات المرضى عبر واتساب إلى مواعيد مؤكدة على مدار الساعة، بدقة طبية ومصادقة معتمدة."
              : "Convert 24/7 patient WhatsApp inquiries into confirmed clinic bookings with clinical safety and medical precision."}
          </p>

          <ol className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs" dir="ltr">
            {["Capture", "Qualify", "Book", "Handoff"].map((step, i) => (
              <li key={step} className="flex items-center gap-3">
                <span className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-medium text-white/90">
                  {step}
                </span>
                {i < 3 ? (
                  <span aria-hidden className="text-white/40">
                    →
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>

        <p className="text-xs text-white/50">
          © {new Date().getFullYear()} ClinicOS™ — {isRtl ? "جميع الحقوق محفوظة" : "All rights reserved"}
        </p>
      </div>

      {/* Form Right Pane */}
      <div className="flex items-center justify-center bg-background px-5 py-12 md:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex items-center justify-between">
            <ClinicOSLogo variant="horizontal" size={32} />
            <LanguageSelector variant="compact" />
          </div>

          <div className="rounded-xl border border-line bg-surface p-6 shadow-xs sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              {t.auth.welcomeBack}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {t.auth.signInSubtitle}
            </p>

            <LoginForm initialNext={initialNext} initialEmail={initialEmail} />

            <div className="mt-6 border-t border-line pt-4 text-center">
              <p className="text-sm text-muted">
                {t.auth.dontHaveAccount}
              </p>
              <Link
                href="/register"
                className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-sm border border-line bg-surface font-semibold text-[#0A3B66] transition-colors hover:border-teal/50 hover:bg-slate-50"
              >
                {t.auth.createAccount}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
