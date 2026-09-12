"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Menu, X } from "lucide-react";
import { SidebarNav, type NavGroup } from "./SidebarNav";
import { LogoutButton, UserBlock, WorkspaceBrand } from "./ShellParts";
import { BranchSelector } from "./BranchSelector";
import { NotificationBell } from "./NotificationBell";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { useLanguage } from "@/lib/i18n/context";

export interface TopbarUser {
  name: string;
  role: string;
  organizationName: string;
  plan: string;
}

export function Topbar({
  user,
  groups,
}: {
  user: TopbarUser;
  groups: NavGroup[];
}) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const { t } = useLanguage();

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-line bg-background/90 px-5 backdrop-blur md:px-8">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
          aria-expanded={open}
          aria-controls="workspace-drawer"
          className="grid h-10 w-10 place-items-center rounded-sm text-ink lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="flex min-w-0 items-center gap-2.5">
          <span className="truncate text-sm font-semibold text-ink">
            {user.organizationName}
          </span>
          {user.plan ? <Badge>{user.plan} {t.common.plan}</Badge> : null}
          <BranchSelector />
        </div>

        <div className="ms-auto flex items-center gap-3">
          <LanguageSelector variant="compact" />
          <NotificationBell />
          <span className="hidden text-sm font-medium text-muted sm:block">
            {user.name}
          </span>
          <span
            aria-hidden
            className="grid h-8 w-8 place-items-center rounded-full bg-[#0A3B66] text-[11px] font-bold text-white"
          >
            {user.name
              .split(" ")
              .slice(0, 2)
              .map((part) => part[0]?.toUpperCase())
              .join("")}
          </span>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-navy/40 backdrop-blur-[2px]"
          />
          <aside
            id="workspace-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Workspace navigation"
            className="absolute inset-y-0 start-0 flex w-72 max-w-[85vw] flex-col border-e border-line bg-surface p-4 shadow-lift"
          >
            <div className="mb-5 flex items-center justify-between px-1">
              <WorkspaceBrand />
              <div className="flex items-center gap-2">
                <LanguageSelector variant="compact" />
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation"
                  className="grid h-9 w-9 place-items-center rounded-sm text-muted hover:text-ink"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <nav aria-label="Workspace">
              <SidebarNav groups={groups} onNavigate={() => setOpen(false)} />
            </nav>
            <div className="mt-auto">
              <div className="-mx-3">
                <LogoutButton />
              </div>
              <UserBlock name={user.name} role={user.role} />
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
