"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Input, Label } from "@/components/ui/Form";
import { useLanguage } from "@/lib/i18n/context";

export function ResetPasswordForm({ token = "" }: { token?: string }) {
  const { t, isRtl } = useLanguage();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!token) {
    return (
      <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h3 className="mt-4 text-base font-bold text-amber-900">
          {t.auth.invalidOrExpiredResetLink}
        </h3>
        <p className="mt-2 text-sm text-amber-800 leading-relaxed">
          {isRtl
            ? "الرابط المستخدم غير صالح أو ربما انتهت صلاحيته. يرجى طلب رابط جديد للمتابعة."
            : "The link you followed is invalid or has expired. Please request a new password reset link."}
        </p>
        <Link
          href="/forgot-password"
          className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-sm bg-[#0A3B66] font-semibold text-white shadow-xs transition hover:bg-[#082E50]"
        >
          {t.auth.requestNewResetLink}
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="mt-6 rounded-lg border border-teal/30 bg-teal/5 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal/20 text-teal">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="mt-4 text-base font-bold text-ink">
          {t.auth.passwordResetSuccess}
        </h3>
        <Link
          href="/login"
          className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-sm bg-[#0A3B66] font-semibold text-white shadow-xs transition hover:bg-[#082E50]"
        >
          {t.auth.signIn}
        </Link>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!password || password.length < 8) {
      setError(t.auth.minPasswordLength);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.auth.passwordsDoNotMatch);
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (response.ok && result.ok) {
        setSuccess(true);
        return;
      }

      setError(
        result.error ??
          (isRtl
            ? "تعذر تحديث كلمة المرور. يرجى المحاولة لاحقًا."
            : "Unable to reset password. Please try again.")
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

      <div className="space-y-4">
        <div>
          <Label htmlFor="password">{t.auth.newPassword}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            dir="ltr"
            placeholder={t.auth.newPasswordPlaceholder}
          />
          <span className="mt-1 block text-xs text-muted">
            {t.auth.minPasswordLength}
          </span>
        </div>

        <div>
          <Label htmlFor="confirmPassword">{t.auth.confirmPassword}</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
            dir="ltr"
            placeholder={t.auth.confirmPasswordPlaceholder}
          />
        </div>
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
        {pending ? t.auth.resettingPassword : t.auth.resetPasswordButton}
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
