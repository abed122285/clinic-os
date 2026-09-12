"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { FieldError, Input, Label, Select, SubmitButton, Textarea } from "@/components/ui/Form";
import { useLanguage } from "@/lib/i18n/context";

type Errors = Partial<Record<"name" | "clinic" | "email", string>>;

export function ContactForm() {
  const [pending, setPending] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const { t } = useLanguage();
  const f = t.marketing.subpages.contact.form;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const clinic = String(data.get("clinic") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();

    const nextErrors: Errors = {};
    if (!name) nextErrors.name = f.errors.name;
    if (!clinic) nextErrors.clinic = f.errors.clinic;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = f.errors.email;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setPending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          clinic,
          email,
          whatsapp: String(data.get("whatsapp") ?? "").trim(),
          locations: String(data.get("locations") ?? ""),
          message: String(data.get("message") ?? "").trim(),
          company: String(data.get("company") ?? ""),
        }),
      });
      const result = (await response.json()) as { ok?: boolean };
      if (response.ok && result.ok) {
        setSucceeded(true);
        form.reset();
      }
    } catch {
      setSucceeded(false);
    } finally {
      setPending(false);
    }
  }

  if (succeeded) {
    return (
      <div className="rounded-md border border-line bg-surface p-8 shadow-float md:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-success/10 text-success">
          <CheckCircle2 size={24} aria-hidden />
        </span>
        <h3 className="mt-5 text-xl font-semibold text-ink">{f.success.title}</h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
          {f.success.description}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-md border border-line bg-surface p-6 shadow-float md:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">{f.nameLabel}</Label>
          <Input id="name" name="name" autoComplete="name" placeholder={f.namePlaceholder} required aria-invalid={Boolean(errors.name)} />
          <FieldError message={errors.name} />
        </div>
        <div>
          <Label htmlFor="clinic">{f.clinicLabel}</Label>
          <Input id="clinic" name="clinic" autoComplete="organization" placeholder={f.clinicPlaceholder} required aria-invalid={Boolean(errors.clinic)} />
          <FieldError message={errors.clinic} />
        </div>
        <div>
          <Label htmlFor="email">{f.emailLabel}</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder={f.emailPlaceholder} required aria-invalid={Boolean(errors.email)} />
          <FieldError message={errors.email} />
        </div>
        <div>
          <Label htmlFor="whatsapp">{f.whatsappLabel}</Label>
          <Input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" dir="ltr" placeholder={f.whatsappPlaceholder} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="locations">{f.locationsLabel}</Label>
          <Select id="locations" name="locations" defaultValue="1">
            <option value="1">{f.locationsOptions[0]}</option>
            <option value="2-3">{f.locationsOptions[1]}</option>
            <option value="4-9">{f.locationsOptions[2]}</option>
            <option value="10+">{f.locationsOptions[3]}</option>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="message">{f.messageLabel}</Label>
          <Textarea id="message" name="message" placeholder={f.messagePlaceholder} />
        </div>
      </div>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <SubmitButton pending={pending}>{pending ? f.submitting : f.submit}</SubmitButton>
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <p className="text-xs text-muted">{t.marketing.subpages.contact.fastResponseSub}</p>
      </div>
    </form>
  );
}
