import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { ResetPasswordForm } from "./ResetPasswordForm";
import { ClinicOSLogo } from "@/components/brand/ClinicOSLogo";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Set New Password · ClinicOS",
  description: "Set a new password for your ClinicOS workspace account.",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { t, isRtl } = await getServerTranslation();
  const session = await getSession();
  if (session) redirect("/app");

  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token.trim() : "";

  return (
    <main id="main" className="grid min-h-svh lg:grid-cols-2">
      {/* Brand Hero Left Pane */}
      <div className="hidden flex-col justify-between bg-[#0A3B66] p-10 text-white xl:p-14 lg:flex">
        <div className="flex items-center justify-between">
          <ClinicOSLogo variant="horizontal" light size={36} />
          <LanguageSelector className="bg-white/10 text-white border-white/20" />
        </div>

        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-light/30 bg-teal/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-light">
            <span>Security & Privacy</span>
            <span className="h-1 w-1 rounded-full bg-teal-light" />
            <span>Password Protection</span>
          </div>

          <h2 className="max-w-md text-balance text-3xl font-bold leading-[1.2] tracking-tight md:text-4xl text-white">
            {isRtl ? "حماية متقدمة لبياناتك." : "Advanced Account Protection."}
          </h2>
          <p className="mt-3 max-w-md text-base leading-relaxed text-white/80">
            {t.brand.smarterCare}
          </p>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/70">
            {isRtl
              ? "يتم تشفير كلمات المرور باستخدام أحدث خوارزميات التجزئة المشفرة، مع إنهاء فوري لأي جلسات نشطة عند إعادة التعيين."
              : "Passwords are salted and cryptographically hashed with scrypt, and all existing active sessions are terminated upon reset."}
          </p>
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
              {t.auth.resetPasswordTitle}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              {t.auth.resetPasswordSubtitle}
            </p>

            <ResetPasswordForm token={token} />
          </div>
        </div>
      </div>
    </main>
  );
}
