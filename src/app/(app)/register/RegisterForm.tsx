"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Input, Label } from "@/components/ui/Form";
import { useLanguage } from "@/lib/i18n/context";

export function RegisterForm() {
  const router = useRouter();
  const { t, isRtl } = useLanguage();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [duplicateEmail, setDuplicateEmail] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    clinicName: "",
    email: "",
    password: "",
  });

  function updateField(field: keyof typeof formData, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (field === "email" && duplicateEmail) {
      setDuplicateEmail(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = formData.name.trim();
    const clinicName = formData.clinicName.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!name || name.length < 2) {
      setError(isRtl ? "يرجى إدخال الاسم الكامل (حرفين على الأقل)" : "Please enter your full name (at least 2 characters).");
      return;
    }

    if (!clinicName || clinicName.length < 2) {
      setError(isRtl ? "يرجى إدخال اسم العيادة (حرفين على الأقل)" : "Please enter your clinic name (at least 2 characters).");
      return;
    }

    if (!email || !email.includes("@")) {
      setError(isRtl ? "يرجى إدخال بريد إلكتروني صحيح" : "Please enter a valid work email address.");
      return;
    }

    if (!password || password.length < 8) {
      setError(t.auth.minPasswordLength);
      return;
    }

    setPending(true);
    setError(null);
    setDuplicateEmail(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, clinicName, email, password }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        code?: string;
        error?: string;
        next?: string;
      };

      if (response.ok && result.ok) {
        router.replace(result.next ?? "/app");
        router.refresh();
        return;
      }

      if (response.status === 409 || result.code === "EMAIL_EXISTS") {
        setDuplicateEmail(email);
        return;
      }

      setError(result.error ?? (isRtl ? "تعذر إنشاء الحساب. يرجى المحاولة لاحقًا." : "Unable to create account."));
    } catch {
      setError(isRtl ? "تعذر الاتصال بالخادم. يرجى المحاولة لاحقًا." : "Unable to reach the server. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6">
      {duplicateEmail ? (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-teal/40 bg-teal/5 p-4 text-ink shadow-xs"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0 rounded-full bg-teal/15 p-1.5 text-teal">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-ink">
                {t.auth.emailAlreadyRegisteredTitle}
              </h3>
              <p className="mt-1 text-xs text-muted leading-relaxed">
                {t.auth.emailAlreadyRegisteredPrompt}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => router.push(`/login?email=${encodeURIComponent(duplicateEmail)}`)}
                  className="inline-flex h-9 items-center justify-center rounded-sm bg-[#0A3B66] px-4 text-xs font-semibold text-white shadow-xs transition hover:bg-[#082E50]"
                >
                  {t.auth.signInWithThisEmail}
                </button>
                <button
                  type="button"
                  onClick={() => setDuplicateEmail(null)}
                  className="inline-flex h-9 items-center justify-center rounded-sm border border-line bg-surface px-3 text-xs font-medium text-muted hover:bg-slate-50"
                >
                  {t.auth.useDifferentEmail}
                </button>
              </div>
            </div>
          </div>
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
          <Label htmlFor="name">{t.auth.fullName}</Label>
          <Input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={(e) => updateField("name", e.target.value)}
            autoComplete="name"
            required
            placeholder={t.auth.fullNamePlaceholder}
          />
        </div>

        <div>
          <Label htmlFor="clinicName">{t.auth.clinicName}</Label>
          <Input
            id="clinicName"
            name="clinicName"
            type="text"
            value={formData.clinicName}
            onChange={(e) => updateField("clinicName", e.target.value)}
            autoComplete="organization"
            required
            placeholder={t.auth.clinicNamePlaceholder}
          />
        </div>

        <div>
          <Label htmlFor="email">{t.auth.workEmail}</Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            autoComplete="email"
            required
            dir="ltr"
            placeholder={t.auth.emailPlaceholder}
          />
        </div>

        <div>
          <Label htmlFor="password">{t.auth.password}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={(e) => updateField("password", e.target.value)}
            autoComplete="new-password"
            required
            dir="ltr"
            placeholder="••••••••••"
          />
          <span className="mt-1 block text-xs text-muted">
            {t.auth.minPasswordLength}
          </span>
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
        {pending ? t.auth.creatingAccount : t.auth.createAccount}
      </button>
    </form>
  );
}
