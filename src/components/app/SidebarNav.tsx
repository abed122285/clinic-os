"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Building2,
  CalendarCheck2,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  Settings,
  Sparkles,
  Stethoscope,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export interface NavItem {
  href: string;
  label: string;
  iconKey: NavIconKey;
}

export type NavIconKey =
  | "overview"
  | "inbox"
  | "leads"
  | "bookings"
  | "analytics"
  | "settings"
  | "services"
  | "departments"
  | "knowledge"
  | "faqs"
  | "ai";

const ICONS: Record<NavIconKey, LucideIcon> = {
  overview: LayoutDashboard,
  inbox: Inbox,
  leads: UserCheck,
  bookings: CalendarCheck2,
  analytics: BarChart3,
  settings: Settings,
  services: Stethoscope,
  departments: Building2,
  knowledge: BookOpen,
  faqs: HelpCircle,
  ai: Sparkles,
};

export interface NavGroup {
  label?: string;
  items: NavItem[];
}

export function SidebarNav({
  groups,
  onNavigate,
}: {
  groups: NavGroup[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navLabelMap: Record<NavIconKey, string> = {
    overview: t.nav.overview,
    inbox: t.nav.inbox,
    leads: t.nav.leads,
    bookings: t.nav.bookings,
    services: t.nav.services,
    departments: t.nav.departments,
    knowledge: t.nav.knowledge,
    faqs: t.nav.faqs,
    analytics: t.nav.analytics,
    settings: t.nav.settings,
    ai: t.nav.ai,
  };

  const groupLabelMap: Record<string, string> = {
    "Patient Operations": t.nav.groups.patientOperations,
    "Clinic Configuration": t.nav.groups.clinicConfiguration,
    Insights: t.nav.groups.insights,
    Administration: t.nav.groups.administration,
  };

  return (
    <>
      {groups.map((group, gi) => {
        const localizedGroup = group.label ? groupLabelMap[group.label] ?? group.label : null;
        return (
          <div key={group.label ?? `group-${gi}`} className={gi > 0 ? "mt-5" : ""}>
            {localizedGroup ? (
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted/80">
                {localizedGroup}
              </p>
            ) : null}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active =
                  item.href === "/app"
                    ? pathname === "/app"
                    : pathname.startsWith(item.href);
                const Icon = ICONS[item.iconKey];
                const localizedLabel = navLabelMap[item.iconKey] ?? item.label;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-sm px-3 py-2 text-sm transition-all ${
                        active
                          ? "bg-[#0A3B66]/8 font-semibold text-[#0A3B66] border-s-2 border-teal"
                          : "text-muted hover:bg-slate-100 hover:text-ink"
                      }`}
                    >
                      <Icon
                        size={17}
                        aria-hidden
                        className={`shrink-0 ${active ? "text-teal" : "text-muted"}`}
                      />
                      {localizedLabel}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </>
  );
}
