"use client";

import { BarChart3, CalendarCheck2, Inbox, LayoutDashboard, MessageCircle, Settings, Timer, UserCheck, UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Section, SectionHeader } from "@/components/ui/Layout";
import { Reveal } from "@/components/motion/Reveal";
import { useLanguage } from "@/lib/i18n/context";

const metricIcons = [MessageCircle, UserCheck, CalendarCheck2, UsersRound, Timer];

function DashboardMock() {
  const { t } = useLanguage();
  const d = t.marketing.dashboardPreview;

  const sideNav = [
    { icon: LayoutDashboard, label: d.sideNav.overview, active: true },
    { icon: Inbox, label: d.sideNav.inbox },
    { icon: UserCheck, label: d.sideNav.leads },
    { icon: CalendarCheck2, label: d.sideNav.bookings },
    { icon: BarChart3, label: d.sideNav.analytics },
    { icon: Settings, label: d.sideNav.settings },
  ];

  return (
    <div className="overflow-hidden rounded-md border border-line bg-surface text-start shadow-float">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-ink">
          <span aria-hidden className="grid h-6 w-6 place-items-center rounded-[7px] bg-navy">
            <span className="block h-2.5 w-2.5 rounded-[2px] border-2 border-white" />
          </span>
          Clinic OS
        </span>
        <Badge tone="live">{d.live}</Badge>
      </div>

      <div className="flex">
        <aside className="hidden w-44 shrink-0 flex-col gap-1 border-e border-line p-3 md:flex">
          {sideNav.map((item) => (
            <span
              key={item.label}
              className={`flex items-center gap-2.5 rounded-sm px-3 py-2 text-sm ${
                item.active
                  ? "bg-navy/5 font-medium text-ink"
                  : "text-muted"
              }`}
            >
              <item.icon size={15} aria-hidden />
              {item.label}
            </span>
          ))}
        </aside>

        <div className="min-w-0 flex-1 p-5 md:p-6">
          <p className="text-sm text-muted">{d.goodMorning}</p>
          <h3 className="mt-0.5 text-xl font-bold tracking-tight text-ink">{d.overview}</h3>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {d.metrics.map((metric, i) => {
              const Icon = metricIcons[i] ?? MessageCircle;
              return (
                <div key={metric.label} className="rounded-sm border border-line bg-background p-4">
                  <Icon size={16} className="text-muted" aria-hidden />
                  <p className="mt-2.5 text-2xl font-bold tracking-tight text-ink">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs font-medium leading-snug text-muted">
                    {metric.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 border-t border-line pt-5">
            <h4 className="text-sm font-semibold text-ink">{d.recentActivity}</h4>
            <ul className="mt-3">
              {d.recentRows.map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between gap-3 border-b border-line/60 py-2.5 last:border-0"
                >
                  <span className="flex min-w-0 items-center gap-2.5 text-sm text-ink">
                    <span
                      aria-hidden
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        row.tone === "success"
                          ? "bg-success"
                          : row.tone === "navy"
                            ? "bg-navy"
                            : "bg-muted/40"
                      }`}
                    />
                    <span className="truncate">{row.label}</span>
                  </span>
                  <Badge tone={row.tone === "success" ? "success" : row.tone === "navy" ? "navy" : "default"}>
                    {row.status}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardPreview() {
  const { t } = useLanguage();
  const d = t.marketing.dashboardPreview;

  return (
    <Section>
      <SectionHeader
        eyebrow={d.eyebrow}
        title={d.title}
        sub={d.subtitle}
      />
      <Reveal className="mx-auto mt-14 max-w-4xl">
        <DashboardMock />
        <p className="mt-4 text-center text-xs text-muted">
          {d.sampleDataNote}
        </p>
      </Reveal>
    </Section>
  );
}
