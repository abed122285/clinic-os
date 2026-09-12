import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth/session";
import { getUserById } from "@/server/data/seed";
import { can } from "@/server/auth/permissions";
import { getAuditLogs, getAuditLogFilters } from "@/server/audit/audit-service";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { Shield, ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Filter } from "lucide-react";
import { getServerTranslation } from "@/lib/i18n/server";

export const metadata = { title: "Audit Logs · ClinicOS" };

function formatRiyadhDateTime(dateStr: string, locale: string): string {
  try {
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA" : "en-GB", {
      timeZone: "Asia/Riyadh",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(d);
  } catch {
    return dateStr;
  }
}

function renderActionBadge(action: string) {
  if (action.includes("deleted") || action.includes("lockout") || action.includes("failed")) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
        {action}
      </span>
    );
  }
  if (action.includes("updated") || action.includes("takeover") || action.includes("cancel")) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        {action}
      </span>
    );
  }
  if (action.includes("created") || action.includes("success") || action.includes("connected")) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        {action}
      </span>
    );
  }
  return <Badge tone="default">{action}</Badge>;
}

export default async function AuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{
    action?: string;
    entityType?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}) {
  const { t, locale, isRtl } = await getServerTranslation();
  const session = await getSession();
  if (!session) redirect("/login");

  if (!can(session.role, "audit.read")) {
    return (
      <EmptyState
        tone="restricted"
        icon={Shield}
        title={t.audit.accessRestrictedTitle}
        body={t.audit.accessRestrictedBody}
      />
    );
  }

  const user = await getUserById(session.sub);
  if (!user) redirect("/login");

  const params = await searchParams;
  const action = params.action || undefined;
  const entityType = params.entityType || undefined;
  const fromParam = params.from || undefined;
  const toParam = params.to || undefined;
  const pageNumber = Math.max(parseInt(params.page || "1", 10), 1);
  const pageSize = 20;
  const offset = (pageNumber - 1) * pageSize;

  let from: Date | undefined;
  let to: Date | undefined;
  if (fromParam && /^\d{4}-\d{2}-\d{2}$/.test(fromParam)) {
    from = new Date(`${fromParam}T00:00:00.000+03:00`);
  }
  if (toParam && /^\d{4}-\d{2}-\d{2}$/.test(toParam)) {
    to = new Date(`${toParam}T23:59:59.999+03:00`);
  }

  const [logsResult, availableFilters] = await Promise.all([
    getAuditLogs(user.organizationId, {
      action,
      entityType,
      from,
      to,
      limit: pageSize,
      offset,
    }),
    getAuditLogFilters(user.organizationId),
  ]);

  const totalPages = Math.max(Math.ceil(logsResult.total / pageSize), 1);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/app/settings"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-ink transition-colors mb-2"
          >
            {isRtl ? <ArrowRight className="h-3 w-3" /> : <ArrowLeft className="h-3 w-3" />} {t.settings.title}
          </Link>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-ink">{t.audit.title}</h1>
            <Badge tone="default">{isRtl ? "غير قابل للتعديل" : "Immutable"}</Badge>
          </div>
          <p className="mt-1 text-sm text-muted">
            {t.audit.subtitle}
          </p>
        </div>
      </header>

      {/* Filter Bar */}
      <form
        method="GET"
        className="grid grid-cols-1 gap-3 rounded-md border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-5 items-end"
      >
        <div>
          <label className="block text-xs font-medium text-muted mb-1">{t.audit.filterAction}</label>
          <select
            name="action"
            defaultValue={action || ""}
            className="w-full rounded-md border border-line bg-background px-3 py-1.5 text-xs text-ink focus:outline-none focus:ring-1 focus:ring-navy"
          >
            <option value="">{t.audit.allActions}</option>
            {availableFilters.actions.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-muted mb-1">{t.audit.filterEntity}</label>
          <select
            name="entityType"
            defaultValue={entityType || ""}
            className="w-full rounded-md border border-line bg-background px-3 py-1.5 text-xs text-ink focus:outline-none focus:ring-1 focus:ring-navy"
          >
            <option value="">{t.audit.allEntities}</option>
            {availableFilters.entityTypes.map((ent) => (
              <option key={ent} value={ent}>
                {ent}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-muted mb-1">{t.audit.filterDateFrom}</label>
          <input
            type="date"
            name="from"
            defaultValue={fromParam || ""}
            className="w-full rounded-md border border-line bg-background px-3 py-1.5 text-xs text-ink focus:outline-none focus:ring-1 focus:ring-navy"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-muted mb-1">{t.audit.filterDateTo}</label>
          <input
            type="date"
            name="to"
            defaultValue={toParam || ""}
            className="w-full rounded-md border border-line bg-background px-3 py-1.5 text-xs text-ink focus:outline-none focus:ring-1 focus:ring-navy"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-navy px-3 py-1.5 text-xs font-medium text-white hover:bg-navy/90 transition-colors"
          >
            <Filter className="h-3 w-3" /> {t.common.filter}
          </button>
          <Link
            href="/app/settings/audit"
            className="inline-flex items-center justify-center rounded-md border border-line bg-background px-3 py-1.5 text-xs font-medium text-muted hover:text-ink transition-colors"
          >
            {t.common.reset}
          </Link>
        </div>
      </form>

      {/* Audit Log Table */}
      {logsResult.items.length === 0 ? (
        <EmptyState
          icon={Shield}
          title={t.audit.noLogs}
          body={isRtl ? "لم يتم العثور على سجلات تطابق معايير التصفية المحددة." : "No security or administrative audit records match your query filters."}
        />
      ) : (
        <div className="overflow-hidden rounded-md border border-line bg-surface shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs text-ink">
              <thead className="border-b border-line bg-background/50 font-medium text-muted">
                <tr>
                  <th className="px-4 py-3 text-start">{t.audit.columns.timestamp}</th>
                  <th className="px-4 py-3 text-start">{t.audit.columns.action}</th>
                  <th className="px-4 py-3 text-start">{t.audit.columns.entity}</th>
                  <th className="px-4 py-3 text-start">{t.audit.columns.user}</th>
                  <th className="px-4 py-3 text-start">{t.audit.columns.details}</th>
                  <th className="px-4 py-3 text-start">{isRtl ? "عنوان IP والسياق" : "IP / Context"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {logsResult.items.map((log) => (
                  <tr key={log.id} className="hover:bg-background/40 transition-colors">
                    <td className="px-4 py-3 font-mono text-[11px] text-muted whitespace-nowrap" dir="ltr">
                      {formatRiyadhDateTime(log.createdAt, locale)}
                    </td>
                    <td className="px-4 py-3">
                      {renderActionBadge(log.action)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="font-semibold text-ink capitalize">{log.entityType}</span>
                      {log.entityId && (
                        <span className="ms-1.5 text-[11px] text-muted font-mono" dir="ltr" title={log.entityId}>
                          ({log.entityId.length > 12 ? log.entityId.slice(0, 12) + "…" : log.entityId})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {log.actorName || log.actorEmail ? (
                        <div>
                          <p className="font-medium text-ink">{log.actorName || (isRtl ? "موظف" : "Staff")}</p>
                          {log.actorEmail && <p className="text-[11px] text-muted" dir="ltr">{log.actorEmail}</p>}
                        </div>
                      ) : (
                        <span className="text-muted italic">{isRtl ? "النظام" : "System"}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      {log.metadata && Object.keys(log.metadata).length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {Object.entries(log.metadata).slice(0, 4).map(([k, v]) => (
                            <span
                              key={k}
                              className="inline-flex items-center rounded-sm bg-background border border-line px-1.5 py-0.5 text-[10px] text-muted"
                              title={`${k}: ${JSON.stringify(v)}`}
                            >
                              <strong className="text-ink me-1">{k}:</strong>
                              <span className="truncate max-w-[100px]">{String(v)}</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-muted text-[11px]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-muted whitespace-nowrap">
                      <p className="font-mono" dir="ltr">{log.ipAddress || "—"}</p>
                      {log.userAgent && (
                        <p className="truncate max-w-[120px] text-[10px]" dir="ltr" title={log.userAgent}>
                          {log.userAgent}
                        </p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-line px-4 py-3 bg-background/20 text-xs text-muted">
            <p>
              {isRtl ? (
                <>
                  عرض <span className="font-medium text-ink">{offset + 1}</span> إلى{" "}
                  <span className="font-medium text-ink">{Math.min(offset + pageSize, logsResult.total)}</span> من أصل{" "}
                  <span className="font-medium text-ink">{logsResult.total}</span> سجل
                </>
              ) : (
                <>
                  Showing <span className="font-medium text-ink">{offset + 1}</span> to{" "}
                  <span className="font-medium text-ink">{Math.min(offset + pageSize, logsResult.total)}</span> of{" "}
                  <span className="font-medium text-ink">{logsResult.total}</span> events
                </>
              )}
            </p>
            <div className="flex gap-1">
              {pageNumber > 1 ? (
                <Link
                  href={{
                    pathname: "/app/settings/audit",
                    query: { ...params, page: String(pageNumber - 1) },
                  }}
                  className="inline-flex items-center gap-1 rounded border border-line bg-background px-2.5 py-1 hover:bg-surface text-ink transition-colors"
                >
                  {isRtl ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />} {t.audit.pagination.previous}
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1 rounded border border-line bg-background/50 px-2.5 py-1 text-muted/50 cursor-not-allowed">
                  {isRtl ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />} {t.audit.pagination.previous}
                </span>
              )}
              {pageNumber < totalPages ? (
                <Link
                  href={{
                    pathname: "/app/settings/audit",
                    query: { ...params, page: String(pageNumber + 1) },
                  }}
                  className="inline-flex items-center gap-1 rounded border border-line bg-background px-2.5 py-1 hover:bg-surface text-ink transition-colors"
                >
                  {t.audit.pagination.next} {isRtl ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                </Link>
              ) : (
                <span className="inline-flex items-center gap-1 rounded border border-line bg-background/50 px-2.5 py-1 text-muted/50 cursor-not-allowed">
                  {t.audit.pagination.next} {isRtl ? <ChevronLeft className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
