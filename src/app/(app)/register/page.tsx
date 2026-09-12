import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/server/auth/session";
import { RegisterForm } from "./RegisterForm";
import { ClinicOSLogo } from "@/components/brand/ClinicOSLogo";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Create Account · ClinicOS",
  description: "Create your clinic workspace on ClinicOS.",
  robots: { index: false, follow: false },
};

export default async function RegisterPage() {
  const { t, isRtl } = await getServerTranslation();
  const session = await getSession();
  if (session) redirect("/app");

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
            <span>AI-Powered</span>
          </div>

          <h2 className="max-w-md text-balance text-3xl font-bold leading-[1.2] tracking-tight md:text-4xl text-white">
            {isRtl ? "إدارة عيادتك بذكاء." : "Intelligent Clinic Operations."}
          </h2>
          <p className="mt-3 max-w-md text-base leading-relaxed text-white/80">
            {t.brand.smarterCare}
          </p>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
            {isRtl
              ? "انضم إلى العيادات الرائدة في المملكة والخليج. حوّل محادثات المرضى عبر واتساب إلى مواعيد مؤكدة على مدار الساعة بدون إجهاد فريق الاستقبال."
              : "Join leading dental and medical clinics across Saudi Arabia and the GCC. Convert WhatsApp conversations into confirmed bookings 24/7 without burning out your front desk."}
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3 max-w-md text-xs">
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <p className="font-semibold text-teal-light">
                {isRtl ? "رد فوري < 10 ثوانٍ" : "Instant Reply < 10s"}
              </p>
              <p className="mt-1 text-white/60">
                {isRtl ? "تحويل الاستفسارات لمواعيد" : "Converts inquiries into bookings"}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/5 p-3">
              <p className="font-semibold text-teal-light">
                {isRtl ? "عزل آمن 100%" : "100% Tenant Isolation"}
              </p>
              <p className="mt-1 text-white/60">
                {isRtl ? "حماية بيانات المرضى والخصوصية" : "Patient data protection and privacy"}
              </p>
            </div>
          </div>
        </div>

        <p className="text-xs text-white/50">
          © {new Date().getFullYear()} ClinicOS™ — {isRtl ? "جميع الحقوق محفوظة" : "All rights reserved"}
        </p>
      </div>

      {/* Form Right Pane */}
      <div className="flex items-center justify-center bg-background px-5 py-10 md:px-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <ClinicOSLogo variant="horizontal" size={32} />
            <LanguageSelector variant="compact" />
          </div>

          <div className="rounded-xl border border-line bg-surface p-6 shadow-xs sm:p-8">
            <h1 className="text-2xl font-bold tracking-tight text-ink">
              {t.auth.registerTitle}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {t.auth.registerSubtitle}
            </p>

            <RegisterForm />

            <div className="mt-6 border-t border-line pt-4 text-center text-sm text-muted">
              <span>{t.auth.alreadyHaveAccount} </span>
              <Link
                href="/login"
                className="font-semibold text-teal hover:underline"
              >
                {t.auth.signIn}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
