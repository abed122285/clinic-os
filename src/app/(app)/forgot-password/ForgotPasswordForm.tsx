"use client";

import { useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input, Label } from "@/components/ui/Form";
import { useLanguage } from "@/lib/i18n/context";

export function ForgotPasswordForm({ initialEmail = "" }: { initialEmail?: string }) {
  const searchParams = useSearchParams();
  const { t, isRtl } = useLanguage();

  const queryEmail = searchParams.get("email")?.trim().toLowerCase() || "";
  const [email, setEmail] = useState(initialEmail || queryEmail);
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError(
        isRtl
          ? "يرجى إدخال بريد إلكتروني صحيح."
          : "Please enter a valid work email address."
      );
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (response.ok && result.ok) {
        setSubmitted(true);
        return;
      }

      setError(
        result.error ??
          (isRtl
            ? "تعذر إرسال طلب إعادة التعيين. يرجى المحاولة لاحقًا."
            : "Unable to process password reset. Please try again.")
      );
    } catch {
      setError(
        isRtl
          ? "تعذر الاتصال بالخادم. يرجى المحاولة لاحقًا."
          : "Unable to reach the server. Please try again."
      );
    } finally {
      setPending(false);
    }
  }

  if (submitted) {
    return (
      <div className="mt-6 rounded-lg border border-teal/30 bg-teal/5 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal/20 text-teal">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        </div>
        <h3 className="mt-4 text-base font-bold text-ink">
          {t.auth.resetLinkSentTitle}
        </h3>
        <p className="mt-2 text-sm text-muted leading-relaxed">
          {t.auth.resetLinkSentMessage}
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-sm bg-[#0A3B66] font-semibold text-white shadow-xs transition hover:bg-[#082E50]"
        >
          {t.auth.backToSignIn}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6">
      {error ? (
        <p
          role="alert"
          className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      ) : null}

      <div>
        <Label htmlFor="email">{t.auth.workEmail}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
          dir="ltr"
          placeholder={t.auth.emailPlaceholder}
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-sm bg-[#0A3B66] font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#082E50] hover:shadow-lift active:translate-y-0 disabled:pointer-events-none disabled:opacity-60"
      >
        {pending ? (
          <span
            aria-hidden
            className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
          />
        ) : null}
        {pending ? t.auth.sendingResetLink : t.auth.sendResetLink}
      </button>

      <div className="mt-6 border-t border-line pt-4 text-center">
        <Link
          href="/login"
          className="text-sm font-semibold text-teal hover:underline"
        >
          {t.auth.backToSignIn}
        </Link>
      </div>
    </form>
  );
}
