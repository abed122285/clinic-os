"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ContentStatus, DepartmentItem, PriceType, ServiceItem } from "@/lib/types";
import { ConfirmDialog, Modal } from "@/components/ui/Dialog";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/Form";
import { ListToolbar, Notice, StatusBadge } from "@/components/app/ListToolbar";
import { EmptyState } from "@/components/ui/EmptyState";
import { truncate } from "@/lib/format";
import { useLanguage } from "@/lib/i18n/context";

interface FormState {
  name: string;
  description: string;
  departmentId: string;
  durationMinutes: string;
  price: string;
  currency: string;
  priceType: PriceType;
  requiresConsultation: boolean;
  depositAmount: string;
  bookingEnabled: boolean;
  status: ContentStatus;
}

function emptyForm(departmentId: string): FormState {
  return {
    name: "",
    description: "",
    departmentId,
    durationMinutes: "30",
    price: "",
    currency: "SAR",
    priceType: "fixed",
    requiresConsultation: false,
    depositAmount: "0",
    bookingEnabled: true,
    status: "active",
  };
}

export function ServicesManager({
  items,
  departments,
  canManage,
}: {
  items: ServiceItem[];
  departments: DepartmentItem[];
  canManage: boolean;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<ServiceItem | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm(""));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(id);
  }, [notice]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (departments.find((d) => d.id === item.departmentId)?.name ?? "").toLowerCase().includes(q);
      const matchesDept = departmentFilter === "all" || item.departmentId === departmentFilter;
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      return matchesQuery && matchesDept && matchesStatus;
    });
  }, [items, query, departmentFilter, statusFilter, departments]);

  function openCreate() {
    setForm(emptyForm(departments[0]?.id ?? ""));
    setErrors({});
    setCreating(true);
  }

  function openEdit(item: ServiceItem) {
    setForm({
      name: item.name,
      description: item.description,
      departmentId: item.departmentId,
      durationMinutes: String(item.durationMinutes),
      price: String(item.price),
      currency: item.currency,
      priceType: item.priceType ?? "fixed",
      requiresConsultation: item.requiresConsultation ?? false,
      depositAmount: String(item.depositAmount ?? 0),
      bookingEnabled: item.bookingEnabled,
      status: item.status,
    });
    setErrors({});
    setEditing(item);
  }

  async function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing && !creating) return;
    setPending(true);
    setErrors({});
    try {
      const response = await fetch(
        editing ? `/api/services/${editing.id}` : "/api/services",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            durationMinutes: Number(form.durationMinutes),
            price: Number(form.price),
            depositAmount: Number(form.depositAmount || 0),
            priceType: form.priceType,
            requiresConsultation: form.requiresConsultation,
          }),
        }
      );
      const result = await response.json();
      if (!response.ok) {
        if (result.errors) setErrors(result.errors);
        else setErrors({ form: result.error ?? t.common.error });
        return;
      }
      setCreating(false);
      setEditing(null);
      setNotice({
        tone: "success",
        message: editing ? t.services.notices.updated : t.services.notices.created,
      });
      router.refresh();
    } catch {
      setErrors({ form: t.common.error });
    } finally {
      setPending(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setPending(true);
    try {
      const response = await fetch(`/api/services/${deleting.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) {
        setNotice({ tone: "error", message: result.error ?? t.common.error });
        return;
      }
      setDeleting(null);
      setNotice({ tone: "success", message: t.services.notices.deleted });
      router.refresh();
    } catch {
      setNotice({ tone: "error", message: t.common.error });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      {notice ? <Notice tone={notice.tone} message={notice.message} /> : null}

      <ListToolbar
        searchPlaceholder={t.services.searchPlaceholder}
        searchValue={query}
        onSearch={setQuery}
        filters={[
          {
            label: t.departments.title,
            value: departmentFilter,
            options: [
              { value: "all", label: `${t.common.all} ${t.departments.title}` },
              ...departments.map((d) => ({ value: d.id, label: d.name })),
            ],
            onChange: setDepartmentFilter,
          },
          {
            label: t.common.status,
            value: statusFilter,
            options: [
              { value: "all", label: t.common.allStatuses },
              { value: "active", label: t.common.active },
              { value: "draft", label: t.common.draft },
              { value: "archived", label: t.common.archived },
            ],
            onChange: setStatusFilter,
          },
        ]}
        action={
          canManage ? (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex h-11 items-center gap-2 rounded-sm bg-navy px-4 text-sm font-semibold text-white shadow-2xs hover:bg-navy/90 transition-colors"
            >
              <Plus size={16} />
              <span>{t.services.addService}</span>
            </button>
          ) : null
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          title={t.services.noServices}
          body={query ? t.crm.noMatchingBody : t.services.subtitle}
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-line bg-surface shadow-float">
          <table className="w-full text-start text-sm">
            <thead className="bg-background border-b border-line text-xs font-semibold text-muted">
              <tr>
                <th className="px-4 py-3 text-start">{t.services.columns.name}</th>
                <th className="px-4 py-3 text-start">{t.services.columns.department}</th>
                <th className="px-4 py-3 text-start">{t.services.columns.duration}</th>
                <th className="px-4 py-3 text-start">{t.services.columns.price}</th>
                <th className="px-4 py-3 text-start">{t.services.columns.status}</th>
                <th className="px-4 py-3 text-end">{t.services.columns.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {filtered.map((item) => {
                const dept = departments.find((d) => d.id === item.departmentId);
                return (
                  <tr key={item.id} className="transition-colors hover:bg-background/50">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-ink">{item.name}</p>
                      {item.description ? (
                        <p className="text-xs text-muted truncate max-w-xs">{truncate(item.description, 60)}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5 text-muted">{dept?.name ?? "—"}</td>
                    <td className="px-4 py-3.5 text-muted font-mono" dir="ltr">{item.durationMinutes} {t.services.minutes}</td>
                    <td className="px-4 py-3.5 font-semibold text-ink" dir="ltr">
                      {item.price} {t.services.sar}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3.5 text-end">
                      {canManage && (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="rounded-sm p-1.5 text-muted hover:text-ink hover:bg-background transition-colors"
                            aria-label={t.common.edit}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(item)}
                            className="rounded-sm p-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                            aria-label={t.common.delete}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit / Create Modal */}
      <Modal
        open={creating || Boolean(editing)}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        title={editing ? t.services.form.editTitle : t.services.form.newTitle}
      >
        <form onSubmit={submitForm} className="space-y-4">
          <div>
            <Label htmlFor="srv-name">{t.services.form.nameLabel}</Label>
            <Input
              id="srv-name"
              required
              placeholder={t.services.form.namePlaceholder}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name ? <FieldError>{errors.name}</FieldError> : null}
          </div>

          <div>
            <Label htmlFor="srv-dept">{t.services.form.deptLabel}</Label>
            <Select
              id="srv-dept"
              value={form.departmentId}
              onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
            >
              <option value="">{t.services.form.selectDept}</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="srv-duration">{t.services.form.durationLabel}</Label>
              <Input
                id="srv-duration"
                type="number"
                required
                min={5}
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="srv-price">{t.services.form.priceLabel}</Label>
              <Input
                id="srv-price"
                type="number"
                required
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="srv-desc">{t.services.form.descriptionLabel}</Label>
            <Textarea
              id="srv-desc"
              rows={3}
              placeholder={t.services.form.descriptionPlaceholder}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setEditing(null);
              }}
              className="rounded-sm border border-line px-4 py-2 text-xs font-semibold text-ink hover:bg-background"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-sm bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
            >
              {pending ? t.common.saving : editing ? t.services.form.submitUpdate : t.services.form.submitCreate}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      {deleting && (
        <ConfirmDialog
          open={Boolean(deleting)}
          onClose={() => setDeleting(null)}
          onConfirm={confirmDelete}
          title={t.services.deleteConfirm.title}
          body={t.services.deleteConfirm.body}
          pending={pending}
        />
      )}
    </div>
  );
}
