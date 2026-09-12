/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Calendar, Clock, Plus, LayoutList } from "lucide-react";
import { Modal } from "@/components/ui/Dialog";
import { updateAppointmentStatus, createAppointment } from "@/app/(app)/app/bookings/actions";
import { useLanguage } from "@/lib/i18n/context";

type EnrichedAppointment = any;
type ContactItem = any;
type ServiceItem = any;

function StatusBadge({ status }: { status: string }) {
  const { t } = useLanguage();
  const tones: Record<string, string> = {
    REQUESTED: "border-amber-200 bg-amber-50 text-amber-700",
    CONFIRMED: "border-success/25 bg-success/10 text-success",
    CANCELLED: "border-red-200 bg-red-50 text-red-700",
    COMPLETED: "border-line bg-background text-muted",
    NO_SHOW: "border-line bg-background text-muted",
  };

  const labels: Record<string, string> = {
    REQUESTED: t.bookings.statuses.requested,
    CONFIRMED: t.bookings.statuses.confirmed,
    COMPLETED: t.bookings.statuses.completed,
    CANCELLED: t.bookings.statuses.cancelled,
    NO_SHOW: t.bookings.statuses.noShow,
  };

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tones[status] ?? tones.REQUESTED}`}>
      {labels[status] ?? status}
    </span>
  );
}

export function AppointmentsManager({
  appointments,
  canManage,
  contacts = [],
  services = [],
}: {
  appointments: EnrichedAppointment[];
  canManage: boolean;
  contacts?: ContactItem[];
  services?: ServiceItem[];
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selected, setSelected] = useState<EnrichedAppointment | null>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "day">("list");
  
  // Create Appointment Form State
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({ contactId: "", serviceId: "", date: "", startTime: "09:00", endTime: "10:00", notes: "" });

  const filtered = appointments.filter((appt) => {
    const matchesQuery = appt.reference.toLowerCase().includes(query.toLowerCase()) || appt.contactName.toLowerCase().includes(query.toLowerCase()) || appt.contactPhone.includes(query);
    const matchesStatus = statusFilter === "all" || appt.status === statusFilter;
    const matchesDate = !dateFilter || appt.date === dateFilter;
    return matchesQuery && matchesStatus && matchesDate;
  });

  const groupedByDate = Object.entries(
    filtered.reduce((acc, appt) => {
      acc[appt.date] = acc[appt.date] || [];
      acc[appt.date].push(appt);
      return acc;
    }, {} as Record<string, EnrichedAppointment[]>)
  ).sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime());

  async function handleAction(id: string, action: string) {
    setPending(true);
    setNotice(null);
    const res = await updateAppointmentStatus(id, action as any);
    if (res.ok) {
      setNotice({ tone: "success", message: t.bookings.notifications.updated });
      setSelected(null);
      router.refresh();
    } else {
      setNotice({ tone: "error", message: res.error || t.bookings.notifications.failedUpdate });
    }
    setPending(false);
  }
  
  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setNotice(null);
    const res = await createAppointment(formData);
    if (res.ok) {
      setNotice({ tone: "success", message: t.bookings.notifications.created });
      setIsCreating(false);
      setFormData({ contactId: "", serviceId: "", date: "", startTime: "09:00", endTime: "10:00", notes: "" });
      router.refresh();
    } else {
      setNotice({ tone: "error", message: res.error || t.bookings.notifications.failedCreate });
    }
    setPending(false);
  }

  return (
    <div>
      {notice ? (
        <div className={`mb-5 rounded-sm p-3 text-sm font-medium ${notice.tone === "error" ? "bg-red-50 text-red-700 border border-red-200" : "bg-success/10 text-success border border-success/20"}`}>
          {notice.message}
        </div>
      ) : null}

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full max-w-xs">
            <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input
              type="text"
              placeholder={t.bookings.searchPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-10 w-full rounded-sm border border-line bg-background ps-9 pe-3 text-sm outline-none placeholder:text-muted focus:border-navy"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-sm border border-line bg-background px-3 text-sm outline-none focus:border-navy"
          >
            <option value="all">{t.bookings.allStatuses}</option>
            <option value="REQUESTED">{t.bookings.statuses.requested}</option>
            <option value="CONFIRMED">{t.bookings.statuses.confirmed}</option>
            <option value="COMPLETED">{t.bookings.statuses.completed}</option>
            <option value="CANCELLED">{t.bookings.statuses.cancelled}</option>
            <option value="NO_SHOW">{t.bookings.statuses.noShow}</option>
          </select>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-10 rounded-sm border border-line bg-background px-3 text-sm outline-none focus:border-navy"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-sm border border-line bg-background p-1">
            <button
              onClick={() => setViewMode("list")}
              className={`rounded-sm p-1.5 ${viewMode === "list" ? "bg-surface shadow-xs text-ink" : "text-muted hover:text-ink"}`}
              aria-label={t.bookings.views.list}
            >
              <LayoutList size={16} />
            </button>
            <button
              onClick={() => setViewMode("day")}
              className={`rounded-sm p-1.5 ${viewMode === "day" ? "bg-surface shadow-xs text-ink" : "text-muted hover:text-ink"}`}
              aria-label={t.bookings.views.day}
            >
              <Calendar size={16} />
            </button>
          </div>
          {canManage && (
            <button
              onClick={() => setIsCreating(true)}
              className="inline-flex h-10 items-center gap-2 rounded-sm bg-navy px-4 text-sm font-semibold text-white hover:bg-navy/90 transition-colors"
            >
              <Plus size={16} /> {t.bookings.newBooking}
            </button>
          )}
        </div>
      </div>

      {viewMode === "list" ? (
        <>
          <div className="mt-5 hidden overflow-x-auto rounded-md border border-line bg-surface shadow-float md:block">
            <table className="w-full text-start text-sm">
              <thead className="bg-background">
                <tr>
                  <th className="px-4 py-3 font-medium text-ink text-start">{t.bookings.columns.ref}</th>
                  <th className="px-4 py-3 font-medium text-ink text-start">{t.bookings.columns.patient}</th>
                  <th className="px-4 py-3 font-medium text-ink text-start">{t.bookings.columns.service}</th>
                  <th className="px-4 py-3 font-medium text-ink text-start">{t.bookings.columns.dateTime}</th>
                  <th className="px-4 py-3 font-medium text-ink text-start">{t.bookings.columns.status}</th>
                  <th className="px-4 py-3 font-medium text-ink text-end">{t.bookings.columns.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/60">
                {filtered.map((appt) => (
                  <tr key={appt.id} className="transition-colors hover:bg-background/50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-ink" dir="ltr">{appt.reference}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{appt.contactName}</p>
                      <p className="font-mono text-xs text-muted" dir="ltr">{appt.contactPhone}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-ink">{appt.serviceNameDisplay}</td>
                    <td className="px-4 py-3 text-muted">
                      <p className="text-ink">{appt.date}</p>
                      <p className="text-xs font-mono" dir="ltr">{appt.startTime} - {appt.endTime}</p>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={appt.status} /></td>
                    <td className="px-4 py-3 text-end">
                      <button onClick={() => setSelected(appt)} className="rounded-sm border border-line px-3 py-1.5 text-xs font-semibold text-ink hover:bg-background transition-colors">
                        {t.bookings.viewDetails}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && <p className="mt-8 text-center text-sm text-muted">{t.bookings.noAppointments}</p>}
        </>
      ) : (
        <div className="mt-5 space-y-6">
          {groupedByDate.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted">{t.bookings.noAppointmentsForFilters}</p>
          ) : (
            groupedByDate.map(([date, appts]: [string, any]) => (
              <div key={date} className="rounded-md border border-line bg-surface p-4 shadow-float">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink"><Calendar size={14} aria-hidden /> {date}</h3>
                <ul className="mt-3 space-y-2">
                  {appts.sort((a: any, b: any) => a.startTime.localeCompare(b.startTime)).map((appt: any) => (
                    <li key={appt.id} className="flex items-center justify-between rounded-sm border border-line bg-background px-3 py-2.5 hover:border-navy cursor-pointer transition-colors" onClick={() => setSelected(appt)}>
                      <span className="flex items-center gap-3 text-sm">
                        <Clock size={14} className="text-muted" aria-hidden />
                        <span className="font-mono font-medium text-ink" dir="ltr">{appt.startTime}</span>
                        <span className="text-ink">{appt.serviceNameDisplay}</span>
                        <span className="hidden text-xs text-muted sm:inline">— {appt.contactName}</span>
                      </span>
                      <StatusBadge status={appt.status} />
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      )}

      {/* View Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `${t.bookings.modalTitle} ${selected.reference}` : t.bookings.modalTitle}>
        {selected ? (
          <div className="space-y-4">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted">{t.bookings.patient}</dt><dd className="font-medium text-ink">{selected.contactName}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">{t.bookings.service}</dt><dd className="font-medium text-ink">{selected.serviceNameDisplay}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">{t.bookings.date}</dt><dd className="text-ink">{selected.date}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">{t.bookings.time}</dt><dd className="font-mono text-ink" dir="ltr">{selected.startTime} - {selected.endTime}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">{t.bookings.status}</dt><dd><StatusBadge status={selected.status} /></dd></div>
              <div className="flex justify-between"><dt className="text-muted">{t.bookings.source}</dt><dd className="capitalize text-ink">{selected.source}</dd></div>
              {selected.notes ? <div><dt className="text-muted">{t.bookings.notes}</dt><dd className="mt-1 rounded-sm bg-background p-3 text-sm text-ink">{selected.notes}</dd></div> : null}
            </dl>
            {canManage ? (
              <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                {selected.status === "REQUESTED" && (
                  <button onClick={() => handleAction(selected.id, "confirm")} disabled={pending} className="rounded-sm bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors">
                    {t.bookings.actions.confirm}
                  </button>
                )}
                {(selected.status === "REQUESTED" || selected.status === "CONFIRMED") && (
                  <button onClick={() => handleAction(selected.id, "cancel")} disabled={pending} className="rounded-sm bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 transition-colors">
                    {t.bookings.actions.cancel}
                  </button>
                )}
                {selected.status === "CONFIRMED" && (
                  <>
                    <button onClick={() => handleAction(selected.id, "complete")} disabled={pending} className="rounded-sm bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy/90 transition-colors">
                      {t.bookings.actions.complete}
                    </button>
                    <button onClick={() => handleAction(selected.id, "no-show")} disabled={pending} className="rounded-sm border border-line px-3 py-1.5 text-xs font-semibold text-muted hover:bg-background transition-colors">
                      {t.bookings.actions.noShow}
                    </button>
                  </>
                )}
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal>

      {/* Create Modal */}
      <Modal open={isCreating} onClose={() => setIsCreating(false)} title={t.bookings.createModal.title}>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-ink mb-1">{t.bookings.createModal.patientLabel}</label>
            <select
              required
              value={formData.contactId}
              onChange={(e) => setFormData({ ...formData, contactId: e.target.value })}
              className="h-10 w-full rounded-sm border border-line bg-background px-3 text-sm outline-none focus:border-navy"
            >
              <option value="">{t.bookings.createModal.selectPatient}</option>
              {contacts.map((c: any) => (
                <option key={c.id} value={c.id}>{c.displayName || c.phone}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">{t.bookings.createModal.serviceLabel}</label>
            <select
              required
              value={formData.serviceId}
              onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
              className="h-10 w-full rounded-sm border border-line bg-background px-3 text-sm outline-none focus:border-navy"
            >
              <option value="">{t.bookings.createModal.selectService}</option>
              {services.map((s: any) => (
                <option key={s.id} value={s.id}>{s.name} ({s.price} SAR)</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">{t.bookings.createModal.dateLabel}</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="h-10 w-full rounded-sm border border-line bg-background px-3 text-sm outline-none focus:border-navy"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">{t.bookings.createModal.startTime}</label>
              <input
                type="time"
                required
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="h-10 w-full rounded-sm border border-line bg-background px-3 text-sm outline-none focus:border-navy"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">{t.bookings.createModal.endTime}</label>
              <input
                type="time"
                required
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="h-10 w-full rounded-sm border border-line bg-background px-3 text-sm outline-none focus:border-navy"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink mb-1">{t.bookings.createModal.notesLabel}</label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder={t.bookings.createModal.notesPlaceholder}
              className="w-full rounded-sm border border-line bg-background p-3 text-sm outline-none focus:border-navy"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="rounded-sm border border-line px-4 py-2 text-xs font-semibold text-ink hover:bg-background transition-colors"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-sm bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50 transition-colors"
            >
              {pending ? t.bookings.createModal.creating : t.bookings.createModal.submit}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
