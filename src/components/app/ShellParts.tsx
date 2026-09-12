"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { ClinicOSLogo } from "@/components/brand/ClinicOSLogo";
import { useLanguage } from "@/lib/i18n/context";

function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

function useLogout() {
  const router = useRouter();
  return async function logout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };
}

export function LogoutButton({ iconOnly = false }: { iconOnly?: boolean }) {
  const logout = useLogout();
  const { t } = useLanguage();

  if (iconOnly) {
    return (
      <button
        type="button"
        onClick={logout}
        aria-label={t.auth.logout}
        title={t.auth.logout}
        className="grid h-9 w-9 place-items-center rounded-sm text-muted transition-colors hover:bg-navy/5 hover:text-ink"
      >
        <LogOut size={16} aria-hidden />
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={logout}
      className="flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-muted transition-colors hover:bg-navy/5 hover:text-ink"
    >
      <LogOut size={17} aria-hidden className="shrink-0 rtl:rotate-180" />
      {t.auth.logout}
    </button>
  );
}

export function WorkspaceBrand({ light = false }: { light?: boolean }) {
  return <ClinicOSLogo variant="horizontal" light={light} size={28} />;
}

export function UserBlock({
  name,
  role,
}: {
  name: string;
  role: string;
}) {
  const { t } = useLanguage();
  return (
    <div className="flex items-center gap-3 border-t border-line px-3 pt-4">
      <span
        aria-hidden
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#0A3B66] text-xs font-bold text-white shadow-xs"
      >
        {initialsOf(name)}
      </span>
      <div className="min-w-0 flex-1 text-start">
        <p className="truncate text-sm font-semibold text-ink">{name}</p>
        <p className="truncate text-xs capitalize text-muted">
          {t.common.roles[role as keyof typeof t.common.roles] || role}
        </p>
      </div>
      <LogoutButton iconOnly />
    </div>
  );
}
