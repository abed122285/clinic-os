"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Input, Label } from "@/components/ui/Form";
import { useLanguage } from "@/lib/i18n/context";

export function LoginForm({
  initialNext,
  initialEmail = "",
}: {
  initialNext: string;
  initialEmail?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, isRtl } = useLanguage();

  const queryEmail = searchParams.get("email")?.trim().toLowerCase() || "";
  const resolvedEmail = initialEmail || queryEmail;

  const [email, setEmail] = useState(resolvedEmail);
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setError(
        isRtl
          ? "يرجى إدخال البريد الإلكتروني وكلمة المرور."
          : "Please enter your email and password."
      );
      return;
    }

    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password, next: initialNext }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
        next?: string;
      };
      if (response.ok && result.ok) {
        router.replace(result.next ?? "/app");
        router.refresh();
        return;
      }
      setError(result.error ?? t.auth.loginFailed);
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
      {resolvedEmail ? (
        <div
          role="status"
          className="mb-4 flex items-center gap-2.5 rounded-lg border border-teal/30 bg-teal/5 p-3 text-xs text-ink"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal text-white">
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </span>
          <span>{t.auth.enterPasswordToContinue}</span>
        </div>
      ) : null}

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

        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{t.auth.password}</Label>
            <Link
              href={email ? `/forgot-password?email=${encodeURIComponent(email)}` : "/forgot-password"}
              className="text-xs font-medium text-teal hover:underline focus:outline-none focus:ring-1 focus:ring-teal"
            >
              {t.auth.forgotPassword}
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            autoFocus={Boolean(resolvedEmail)}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            dir="ltr"
            placeholder={t.auth.passwordPlaceholder}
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
        {pending ? t.auth.signingIn : t.auth.signIn}
      </button>
    </form>
  );
}
