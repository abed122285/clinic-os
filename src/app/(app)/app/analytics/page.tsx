import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { getUserById } from "@/server/data/seed";
import { can } from "@/server/auth/permissions";
import { EmptyState } from "@/components/ui/EmptyState";
import { MetricCard, SectionCard } from "@/components/ui/MetricCard";
import { getAnalyticsOverview } from "@/server/analytics/service";
import { AnalyticsFilters } from "@/components/app/entities/AnalyticsFilters";
import { Badge } from "@/components/ui/Badge";
import { BarChart3, MessageCircle, CalendarCheck2, UsersRound, AlertTriangle, CheckCircle } from "lucide-react";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { t } = await getServerTranslation();

  if (!can(session.role, "analytics.view")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.analytics.accessRestrictedTitle}
        body={t.analytics.accessRestrictedBody}
      />
    );
  }

  const user = await getUserById(session.sub);
  if (!user) redirect("/login");

  const params = await searchParams;
  const range = params.range ?? null;
  const from = params.from ?? null;
  const to = params.to ?? null;

  const data = await getAnalyticsOverview(user.organizationId, range, from, to);

  const hasAnyData =
    data.conversations.total > 0 || data.messages.total > 0 || data.appointments.total > 0;

  return (
    <div>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">{t.analytics.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {t.analytics.subtitle}
          </p>
        </div>
        <AnalyticsFilters />
      </header>

      {!hasAnyData ? (
        <div className="mt-7">
          <EmptyState
            icon={BarChart3}
            title={t.analytics.noDataTitle}
            body={t.analytics.noDataBody}
          />
        </div>
      ) : null}

      <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        <MetricCard label={t.analytics.metrics.conversations} value={String(data.conversations.total)} icon={MessageCircle} />
        <MetricCard label={t.analytics.metrics.open} value={String(data.conversations.open)} />
        <MetricCard label={t.analytics.metrics.pendingHandoff} value={String(data.conversations.pendingHandoff)} icon={UsersRound} />
        <MetricCard label={t.analytics.metrics.closed} value={String(data.conversations.closed)} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <MetricCard label={t.analytics.metrics.inboundMessages} value={String(data.messages.inbound)} />
        <MetricCard label={t.analytics.metrics.outboundMessages} value={String(data.messages.outbound)} />
        <MetricCard label={t.analytics.metrics.aiResponses} value={String(data.messages.aiResponses)} />
        <MetricCard label={t.analytics.metrics.failedOutbound} value={String(data.messages.failedOutbound)} icon={AlertTriangle} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <MetricCard label={t.analytics.metrics.appointments} value={String(data.appointments.total)} icon={CalendarCheck2} />
        <MetricCard label={t.analytics.metrics.requested} value={String(data.appointments.requested)} />
        <MetricCard label={t.analytics.metrics.confirmed} value={String(data.appointments.confirmed)} icon={CheckCircle} />
        <MetricCard label={t.analytics.metrics.completed} value={String(data.appointments.completed)} />
        <MetricCard label={t.analytics.metrics.cancelled} value={String(data.appointments.cancelled)} />
        <MetricCard label={t.analytics.metrics.noShow} value={String(data.appointments.noShow)} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <SectionCard title={t.analytics.sections.conversationsOverTime}>
          {data.conversations.overTime.every((d) => d.count === 0) ? (
            <p className="py-8 text-center text-sm text-muted">{t.analytics.noDataTitle}</p>
          ) : (
            <div className="mt-4 space-y-2">
              {data.conversations.overTime.map((bucket) => (
                <div key={bucket.date} className="flex items-center gap-3">
                  <span className="w-24 shrink-0 text-xs text-muted" dir="ltr">{bucket.date}</span>
                  <div className="flex-1">
                    <div className="flex h-6 items-center gap-2">
                      <div
                        className="h-4 rounded-sm bg-teal transition-all"
                        style={{ width: `${Math.max(4, (bucket.count / Math.max(1, Math.max(...data.conversations.overTime.map((b) => b.count)))) * 100)}%` }}
                      />
                      <span className="text-xs font-medium text-ink" dir="ltr">{bucket.count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title={t.analytics.sections.aiAndHandoff}>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-sm border border-line bg-background p-3">
              <p className="text-xs text-muted">{t.analytics.sections.aiHandled}</p>
              <p className="mt-1 text-xl font-bold text-ink" dir="ltr">{data.ai.handled}</p>
            </div>
            <div className="rounded-sm border border-line bg-background p-3">
              <p className="text-xs text-muted">{t.analytics.sections.handoffs}</p>
              <p className="mt-1 text-xl font-bold text-ink" dir="ltr">{data.ai.handoffs}</p>
            </div>
          </div>
          {Object.keys(data.ai.handoffByReason).length > 0 ? (
            <div className="mt-4">
              <p className="text-xs font-semibold text-muted">{t.analytics.sections.handoffReasons}</p>
              <ul className="mt-2 space-y-1">
                {Object.entries(data.ai.handoffByReason).map(([reason, count]) => (
                  <li key={reason} className="flex items-center justify-between text-xs">
                    <span className="capitalize text-muted">{reason.replace(/_/g, " ")}</span>
                    <Badge>{String(count)}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-3 text-xs text-muted">{t.analytics.sections.noHandoffs}</p>
          )}
        </SectionCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <SectionCard title={t.analytics.sections.revenueAndPipeline}>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="rounded-sm border border-line bg-background p-3">
              <p className="text-xs text-muted">{t.analytics.sections.realizedFixed}</p>
              <p className="mt-1 text-lg font-bold text-teal" dir="ltr">{data.revenue.realizedFixed.toLocaleString()} {t.services.sar}</p>
            </div>
            <div className="rounded-sm border border-line bg-background p-3">
              <p className="text-xs text-muted">{t.analytics.sections.realizedEst}</p>
              <p className="mt-1 text-lg font-bold text-ink" dir="ltr">{data.revenue.realizedEstimated.toLocaleString()} {t.services.sar}</p>
            </div>
            <div className="rounded-sm border border-line bg-background p-3">
              <p className="text-xs text-muted">{t.analytics.sections.pipelineFixed}</p>
              <p className="mt-1 text-lg font-bold text-[#0A3B66]" dir="ltr">{data.revenue.pipelineFixed.toLocaleString()} {t.services.sar}</p>
            </div>
            <div className="rounded-sm border border-line bg-background p-3">
              <p className="text-xs text-muted">{t.analytics.sections.pipelineEst}</p>
              <p className="mt-1 text-lg font-bold text-ink" dir="ltr">{data.revenue.pipelineEstimated.toLocaleString()} {t.services.sar}</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard title={t.analytics.sections.leadSources}>
           <div className="mt-3">
              <p className="text-xs text-muted mb-2">{t.analytics.sections.totalLeads}: <span dir="ltr">{data.leads.total}</span></p>
              <ul className="space-y-2">
                {Object.entries(data.leads.bySource).map(([source, count]) => (
                  <li key={source} className="flex justify-between items-center text-sm border-b border-line pb-1 last:border-0">
                    <span className="capitalize">{source}</span>
                    <Badge tone="default">{String(count)}</Badge>
                  </li>
                ))}
              </ul>
           </div>
        </SectionCard>

        <SectionCard title={t.analytics.sections.topServices}>
           <div className="mt-3">
              <ul className="space-y-2">
                {data.services.length === 0 ? <p className="text-xs text-muted">{t.analytics.sections.noServicesBooked}</p> : null}
                {data.services.map(s => (
                  <li key={s.name} className="flex justify-between items-center text-sm border-b border-line pb-1 last:border-0">
                    <span className="truncate pe-2">{s.name}</span>
                    <span className="font-semibold" dir="ltr">{s.count}</span>
                  </li>
                ))}
              </ul>
           </div>
        </SectionCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <SectionCard title={t.analytics.sections.whatsapp}>
          <div className="mt-3 grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-xs text-muted">{t.analytics.sections.connected}</p>
              <p className="mt-1 text-lg font-bold text-teal" dir="ltr">{data.whatsapp.connected}</p>
            </div>
            <div>
              <p className="text-xs text-muted">{t.analytics.sections.disconnected}</p>
              <p className="mt-1 text-lg font-bold text-ink" dir="ltr">{data.whatsapp.disconnected}</p>
            </div>
            <div>
              <p className="text-xs text-muted">{t.analytics.sections.totalInstances}</p>
              <p className="mt-1 text-lg font-bold text-ink" dir="ltr">{data.whatsapp.totalInstances}</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard title={t.analytics.sections.responseTimeTarget}>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-ink" dir="ltr">
              &lt;10 sec
            </span>
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            {t.analytics.sections.targetDescription}
          </p>
        </SectionCard>
      </div>
    </div>
  );
}
