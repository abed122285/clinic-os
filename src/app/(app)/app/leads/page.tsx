import { redirect } from "next/navigation";
import { UserCheck, Users, Calendar, MessageSquare, PlusCircle, Search, Filter } from "lucide-react";
import { getSession } from "@/server/auth/session";
import { can } from "@/server/auth/permissions";
import { EmptyState } from "@/components/ui/EmptyState";
import { contactsRepository } from "@/server/data/repository";
import { getServerTranslation } from "@/lib/i18n/server";
import Link from "next/link";

export const metadata = { title: "Patients & CRM" };

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string }> | { q?: string; filter?: string };
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { t, locale } = await getServerTranslation();

  if (!can(session.role, "leads.view")) {
    return (
      <EmptyState
        tone="restricted"
        title={t.crm.title}
        body={t.bookings.accessRestrictedBody}
      />
    );
  }

  const resolvedParams = await Promise.resolve(searchParams);
  const query = resolvedParams?.q?.trim() || "";
  const filter = resolvedParams?.filter || "all";

  // Fetch real PostgreSQL CRM data
  const contacts = await contactsRepository.listCRM(session.org, {
    search: query,
    filter,
  });

  // Calculate high-level summary metrics
  const allContacts = await contactsRepository.listCRM(session.org);
  const totalCount = allContacts.length;
  const newCount = allContacts.filter((c) => !c.isReturning).length;
  const returningCount = allContacts.filter((c) => c.isReturning).length;
  const upcomingCount = allContacts.filter((c) => c.nextAppointmentDate !== null).length;

  const filterTabs = [
    { key: "all", label: t.crm.filters.all, count: totalCount },
    { key: "new", label: t.crm.filters.new, count: newCount },
    { key: "returning", label: t.crm.filters.returning, count: returningCount },
    { key: "upcoming_appointment", label: t.crm.filters.upcoming, count: upcomingCount },
    { key: "unconverted", label: t.crm.filters.unconverted },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">{t.crm.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {t.crm.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <form method="GET" action="/app/leads" className="relative">
            <input type="hidden" name="filter" value={filter} />
            <Search size={15} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              name="q"
              placeholder={t.crm.searchPlaceholder}
              defaultValue={query}
              className="w-64 rounded-md border border-line bg-surface ps-9 pe-3 py-1.5 text-sm text-ink outline-none placeholder:text-muted focus:border-navy"
            />
          </form>
        </div>
      </header>

      {/* CRM Summary KPI Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-md border border-line bg-surface p-4 shadow-2xs">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">{t.crm.totalPatients}</span>
            <Users size={16} />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-ink" dir="ltr">{totalCount}</p>
        </div>
        <div className="rounded-md border border-line bg-surface p-4 shadow-2xs">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">{t.crm.newLeads}</span>
            <UserCheck size={16} />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#0A3B66]" dir="ltr">{newCount}</p>
        </div>
        <div className="rounded-md border border-line bg-surface p-4 shadow-2xs">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">{t.crm.returning}</span>
            <PlusCircle size={16} />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-600" dir="ltr">{returningCount}</p>
        </div>
        <div className="rounded-md border border-line bg-surface p-4 shadow-2xs">
          <div className="flex items-center justify-between text-muted">
            <span className="text-xs font-semibold uppercase tracking-wider">{t.crm.withUpcomingApt}</span>
            <Calendar size={16} />
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-purple-600" dir="ltr">{upcomingCount}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-line pb-2 overflow-x-auto">
        <span className="flex items-center gap-1 text-xs font-semibold text-muted uppercase tracking-wider pe-2">
          <Filter size={13} /> {t.crm.filterLabel}
        </span>
        {filterTabs.map((tab) => {
          const active = filter === tab.key;
          const queryParams = new URLSearchParams();
          if (query) queryParams.set("q", query);
          if (tab.key !== "all") queryParams.set("filter", tab.key);
          const href = `/app/leads${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;

          return (
            <Link
              key={tab.key}
              href={href}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-navy text-white shadow-2xs"
                  : "bg-surface text-muted hover:bg-background hover:text-ink border border-line"
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-line/40 text-muted"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Patient CRM List */}
      <div>
        {contacts.length === 0 ? (
          <EmptyState
            icon={UserCheck}
            title={query ? t.crm.noMatching : t.crm.noPatients}
            body={query ? t.crm.noMatchingBody : t.crm.noPatientsBody}
          />
        ) : (
          <div className="overflow-x-auto rounded-md border border-line bg-surface shadow-float">
            <table className="w-full text-start text-sm">
              <thead className="bg-background border-b border-line text-xs font-semibold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3 text-start">{t.crm.columns.patient}</th>
                  <th className="px-4 py-3 text-start">{t.crm.columns.status}</th>
                  <th className="px-4 py-3 text-start">{t.crm.columns.type}</th>
                  <th className="px-4 py-3 text-start">{t.crm.columns.nextAppointment}</th>
                  <th className="px-4 py-3 text-center">{t.crm.columns.history}</th>
                  <th className="px-4 py-3 text-start">{t.crm.columns.tags}</th>
                  <th className="px-4 py-3 text-start">{t.crm.columns.lastActive}</th>
                  <th className="px-4 py-3 text-end">{t.crm.columns.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {contacts.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-background/50">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-ink">{c.displayName || t.crm.unknownPatient}</div>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-muted font-mono">
                        <span dir="ltr">{c.phone}</span>
                        {c.source && (
                          <span className="rounded bg-line/40 px-1.5 py-0.2 text-[10px] uppercase font-sans text-muted">
                            {c.source}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          c.status === "active"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : c.status === "archived"
                            ? "border-line bg-background text-muted"
                            : "border-amber-200 bg-amber-50 text-amber-700"
                        }`}
                      >
                        {c.status === "active" ? t.common.active : c.status === "archived" ? t.common.archived : t.crm.lead}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          c.isReturning
                            ? "border-purple-200 bg-purple-50 text-purple-700"
                            : "border-blue-200 bg-blue-50 text-blue-700"
                        }`}
                      >
                        {c.isReturning ? t.crm.typeReturning : t.crm.typeNew}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {c.nextAppointmentDate ? (
                        <div className="flex items-center gap-1.5 text-xs font-medium text-purple-700">
                          <Calendar size={13} className="shrink-0" />
                          <span dir="ltr">{c.nextAppointmentDate}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted/60">{t.crm.noneScheduled}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-3 text-xs text-muted">
                        <span title={t.bookings.title} className="flex items-center gap-1">
                          <Calendar size={12} /> {c.totalAppointments}
                        </span>
                        <span title={t.inbox.title} className="flex items-center gap-1">
                          <MessageSquare size={12} /> {c.totalConversations}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1 max-w-[180px]">
                        {c.tags.length > 0 ? (
                          c.tags.map((tag) => (
                            <span
                              key={tag.id}
                              className="inline-flex items-center rounded-sm px-1.5 py-0.5 text-[10px] font-medium"
                              style={{ backgroundColor: `${tag.color}15`, color: tag.color }}
                            >
                              {tag.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-muted/60">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted">
                      {new Date(c.lastInteraction).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-GB")}
                    </td>
                    <td className="px-4 py-3.5 text-end">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/app/leads/${c.id}`}
                          className="inline-flex items-center rounded-sm border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink shadow-2xs hover:bg-background transition-colors"
                        >
                          {t.crm.view360}
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
