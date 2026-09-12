"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ContentStatus, DepartmentItem } from "@/lib/types";
import { ConfirmDialog, Modal } from "@/components/ui/Dialog";
import { FieldError, Input, Label, Textarea } from "@/components/ui/Form";
import { ListToolbar, Notice, StatusBadge } from "@/components/app/ListToolbar";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLanguage } from "@/lib/i18n/context";

interface FormState {
  name: string;
  description: string;
  status: ContentStatus;
}

const emptyForm: FormState = { name: "", description: "", status: "active" };

export function DepartmentsManager({
  items,
  canManage,
}: {
  items: DepartmentItem[];
  canManage: boolean;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<DepartmentItem | null>(null);
  const [deleting, setDeleting] = useState<DepartmentItem | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [deleteError, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(id);
  }, [notice]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery = !q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [items, query, statusFilter]);

  function openEdit(item: DepartmentItem) {
    setForm({ name: item.name, description: item.description, status: item.status });
    setErrors({});
    setEditing(item);
  }

  async function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!creating && !editing) return;
    setPending(true);
    setErrors({});
    try {
      const response = await fetch(editing ? `/api/departments/${editing.id}` : "/api/departments", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) {
        if (result.errors) setErrors(result.errors);
        else setErrors({ form: result.error ?? t.common.error });
        return;
      }
      setCreating(false);
      setEditing(null);
      setNotice({ tone: "success", message: editing ? t.departments.notices.updated : t.departments.notices.created });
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
    setError(null);
    try {
      const response = await fetch(`/api/departments/${deleting.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? t.common.error);
        return;
      }
      setDeleting(null);
      setNotice({ tone: "success", message: t.departments.notices.deleted });
      router.refresh();
    } catch {
      setError(t.common.error);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      {notice ? <Notice tone={notice.tone} message={notice.message} /> : null}

      <ListToolbar
        searchPlaceholder={t.departments.searchPlaceholder}
        searchValue={query}
        onSearch={setQuery}
        filters={[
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
              onClick={() => {
                setForm(emptyForm);
                setErrors({});
                setCreating(true);
              }}
              className="inline-flex h-11 items-center gap-2 rounded-sm bg-navy px-4 text-sm font-semibold text-white shadow-2xs hover:bg-navy/90 transition-colors"
            >
              <Plus size={16} />
              <span>{t.departments.addDepartment}</span>
            </button>
          ) : null
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          title={t.departments.noDepartments}
          body={query ? t.crm.noMatchingBody : t.departments.subtitle}
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-line bg-surface shadow-float">
          <table className="w-full text-start text-sm">
            <thead className="bg-background border-b border-line text-xs font-semibold text-muted">
              <tr>
                <th className="px-4 py-3 text-start">{t.departments.columns.name}</th>
                <th className="px-4 py-3 text-start">{t.common.description}</th>
                <th className="px-4 py-3 text-start">{t.departments.columns.status}</th>
                <th className="px-4 py-3 text-end">{t.departments.columns.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-background/50">
                  <td className="px-4 py-3.5 font-semibold text-ink">{item.name}</td>
                  <td className="px-4 py-3.5 text-xs text-muted max-w-md">{item.description || "—"}</td>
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
              ))}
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
        title={editing ? t.departments.form.editTitle : t.departments.form.newTitle}
      >
        <form onSubmit={submitForm} className="space-y-4">
          <div>
            <Label htmlFor="dept-name">{t.departments.form.nameLabel}</Label>
            <Input
              id="dept-name"
              required
              placeholder={t.departments.form.namePlaceholder}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name ? <FieldError>{errors.name}</FieldError> : null}
          </div>

          <div>
            <Label htmlFor="dept-desc">{t.departments.form.descriptionLabel}</Label>
            <Textarea
              id="dept-desc"
              rows={3}
              placeholder={t.departments.form.descriptionPlaceholder}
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
              {pending ? t.common.saving : editing ? t.departments.form.submitUpdate : t.departments.form.submitCreate}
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
          title={t.departments.deleteConfirm.title}
          body={t.departments.deleteConfirm.body}
          pending={pending}
          error={deleteError}
        />
      )}
    </div>
  );
}
