import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getSession } from "@/server/auth/session";
import { getOrganization, getUserById } from "@/server/data/seed";
import { MetricCard, SectionCard } from "@/components/ui/MetricCard";
import { Badge } from "@/components/ui/Badge";
import { getWorkspaceCounts, getDashboardMetrics, getRecentActivityLog } from "@/server/data/repository";
import { translations, type Locale } from "@/lib/i18n/translations";
import {
  CalendarCheck2,
  HelpCircle,
  MessageCircle,
  Timer,
  UserCheck,
  UsersRound,
  BookOpen,
  Stethoscope,
} from "lucide-react";

function getGreeting(locale: Locale): string {
  const hour = new Date().getHours();
  if (locale === "ar") {
    if (hour < 12) return "صباح الخير";
    return "مساء الخير";
  }
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default async function OverviewPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const user = await getUserById(session.sub);
  if (!user) redirect("/login");
  const organization = await getOrganization(user.organizationId);

  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get("clinic_locale")?.value;
  const locale: Locale = cookieLocale === "en" ? "en" : "ar";
  const t = translations[locale];

  const metricsObj = await getDashboardMetrics(user.organizationId);
  const activity = await getRecentActivityLog(user.organizationId);
  const counts = await getWorkspaceCounts(user.organizationId);

  const metrics = [
    { label: t.dashboard.todayAppointments, value: metricsObj.todayAppointments.toString(), icon: CalendarCheck2 },
    { label: t.dashboard.upcomingAppointments, value: metricsObj.upcomingAppointments.toString(), icon: CalendarCheck2 },
    { label: t.dashboard.newLeads, value: metricsObj.newLeads.toString(), icon: UserCheck },
    { label: t.dashboard.bookingRequests, value: metricsObj.bookingRequests.toString(), icon: MessageCircle },
    { label: t.dashboard.pendingHandoffs, value: metricsObj.pendingHandoffs.toString(), icon: UsersRound },
  ];

  const pipelineStages = [
    t.dashboard.pipelineStages.new,
    t.dashboard.pipelineStages.engaged,
    t.dashboard.pipelineStages.qualified,
    t.dashboard.pipelineStages.bookingRequested,
    t.dashboard.pipelineStages.booked,
  ];

  return (
    <div>
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {getGreeting(locale)}، {user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {t.dashboard.summary} {organization?.name ?? (locale === "ar" ? "عيادتك" : "your clinic")}.
        </p>
      </header>

      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            icon={metric.icon}
          />
        ))}
      </div>

      <h2 className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
        {t.dashboard.clinicSetup}
      </h2>
      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <MetricCard label={t.dashboard.activeServices} value={String(counts.activeServices)} icon={Stethoscope} />
        <MetricCard label={t.dashboard.bookingEnabled} value={String(counts.bookingEnabledServices)} icon={CalendarCheck2} />
        <MetricCard label={t.dashboard.knowledgeItems} value={String(counts.knowledgeItems)} icon={BookOpen} />
        <MetricCard label={t.dashboard.faqs} value={String(counts.faqs)} icon={HelpCircle} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_minmax(0,1fr)]">
        <SectionCard title={t.dashboard.recentActivity}>
          {activity.length > 0 ? (
            <ul className="mt-4">
              {activity.map((row) => (
                <li
                  key={row.label}
                  className="flex items-center justify-between gap-3 border-b border-line/60 py-3 last:border-0"
                >
                  <span className="flex min-w-0 items-center gap-2.5 text-sm text-ink">
                    <span
                      aria-hidden
                      className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                        row.tone === "success"
                          ? "bg-teal"
                          : row.tone === "navy"
                            ? "bg-[#0A3B66]"
                            : "bg-muted/40"
                      }`}
                    />
                    <span className="truncate">{row.label}</span>
                  </span>
                  <Badge
                    tone={
                      row.tone === "success" ? "success" : row.tone === "navy" ? "navy" : "default"
                    }
                  >
                    {row.status}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">{t.dashboard.noActivity}</p>
          )}
        </SectionCard>

        <SectionCard title={t.dashboard.leadPipeline}>
          <ol className="mt-4 space-y-0">
            {pipelineStages.map((stage, i, all) => (
              <li key={stage}>
                <div className="flex items-center gap-3 py-2">
                  <span
                    aria-hidden
                    className={`h-2 w-2 rounded-full ${
                      i === all.length - 1 ? "bg-teal" : "bg-muted/40"
                    }`}
                  />
                  <span className="text-sm font-medium text-ink">{stage}</span>
                </div>
                {i < all.length - 1 ? (
                  <div aria-hidden className="ms-[3px] h-3 w-px bg-line" />
                ) : null}
              </li>
            ))}
          </ol>
          <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
            {t.dashboard.pipelineDescription}
          </p>
        </SectionCard>
      </div>

      <p className="mt-10 flex items-center gap-1.5 text-xs text-muted">
        <Timer size={13} aria-hidden className="text-teal" />
        {t.dashboard.responseTimeTarget}
      </p>
    </div>
  );
}
