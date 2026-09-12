"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import {
  KNOWLEDGE_CATEGORIES,
  type ContentStatus,
  type KnowledgeCategory,
  type KnowledgeItem,
} from "@/lib/types";
import { ConfirmDialog, Modal } from "@/components/ui/Dialog";
import { FieldError, Input, Label, Select, Textarea } from "@/components/ui/Form";
import { ListToolbar, Notice, StatusBadge } from "@/components/app/ListToolbar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { truncate } from "@/lib/format";
import { useLanguage } from "@/lib/i18n/context";

const CATEGORY_LABELS: Record<KnowledgeCategory, string> = {
  "clinic-information": "Clinic information",
  services: "Services",
  departments: "Departments",
  policies: "Policies",
  appointments: "Appointments",
  payments: "Payments",
  insurance: "Insurance",
  general: "General",
};

interface FormState {
  title: string;
  category: KnowledgeCategory;
  content: string;
  status: ContentStatus;
}

const emptyForm: FormState = { title: "", category: "general", content: "", status: "draft" };

export function KnowledgeManager({ items, canManage }: { items: KnowledgeItem[]; canManage: boolean }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<KnowledgeItem | null>(null);
  const [viewing, setViewing] = useState<KnowledgeItem | null>(null);
  const [deleting, setDeleting] = useState<KnowledgeItem | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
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
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        CATEGORY_LABELS[item.category].toLowerCase().includes(q);
      const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      return matchesQuery && matchesCategory && matchesStatus;
    });
  }, [items, query, categoryFilter, statusFilter]);

  function openEdit(item: KnowledgeItem) {
    setForm({ title: item.title, category: item.category, content: item.content, status: item.status });
    setErrors({});
    setEditing(item);
  }

  async function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!creating && !editing) return;
    setPending(true);
    setErrors({});
    try {
      const response = await fetch(editing ? `/api/knowledge/${editing.id}` : "/api/knowledge", {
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
      setNotice({ tone: "success", message: editing ? t.knowledge.notices.updated : t.knowledge.notices.created });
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
      const response = await fetch(`/api/knowledge/${deleting.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) {
        setNotice({ tone: "error", message: result.error ?? t.common.error });
        return;
      }
      setDeleting(null);
      setNotice({ tone: "success", message: t.knowledge.notices.deleted });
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
        searchPlaceholder={t.knowledge.searchPlaceholder}
        searchValue={query}
        onSearch={setQuery}
        filters={[
          {
            label: t.common.category,
            value: categoryFilter,
            options: [
              { value: "all", label: `${t.common.all} ${t.common.category}` },
              ...KNOWLEDGE_CATEGORIES.map((cat) => ({ value: cat, label: CATEGORY_LABELS[cat] })),
            ],
            onChange: setCategoryFilter,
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
              onClick={() => {
                setForm(emptyForm);
                setErrors({});
                setCreating(true);
              }}
              className="inline-flex h-11 items-center gap-2 rounded-sm bg-navy px-4 text-sm font-semibold text-white shadow-2xs hover:bg-navy/90 transition-colors"
            >
              <Plus size={16} />
              <span>{t.knowledge.addItem}</span>
            </button>
          ) : null
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          title={t.knowledge.noItems}
          body={query ? t.crm.noMatchingBody : t.knowledge.subtitle}
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-line bg-surface shadow-float">
          <table className="w-full text-start text-sm">
            <thead className="bg-background border-b border-line text-xs font-semibold text-muted">
              <tr>
                <th className="px-4 py-3 text-start">{t.knowledge.columns.title}</th>
                <th className="px-4 py-3 text-start">{t.knowledge.columns.category}</th>
                <th className="px-4 py-3 text-start">{t.knowledge.columns.published}</th>
                <th className="px-4 py-3 text-end">{t.knowledge.columns.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-background/50">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-ink">{item.title}</p>
                    <p className="text-xs text-muted truncate max-w-md">{truncate(item.content, 80)}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge tone="default">{CATEGORY_LABELS[item.category]}</Badge>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3.5 text-end">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setViewing(item)}
                        className="rounded-sm p-1.5 text-muted hover:text-ink hover:bg-background transition-colors"
                        aria-label={t.common.view}
                      >
                        <Eye size={15} />
                      </button>
                      {canManage && (
                        <>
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
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* View Modal */}
      {viewing && (
        <Modal open={Boolean(viewing)} onClose={() => setViewing(null)} title={viewing.title} wide>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge>{CATEGORY_LABELS[viewing.category]}</Badge>
              <StatusBadge status={viewing.status} />
            </div>
            <div className="rounded-sm bg-background p-4 text-sm text-ink leading-relaxed whitespace-pre-wrap">
              {viewing.content}
            </div>
          </div>
        </Modal>
      )}

      {/* Edit / Create Modal */}
      <Modal
        open={creating || Boolean(editing)}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        title={editing ? t.knowledge.form.editTitle : t.knowledge.form.newTitle}
        wide
      >
        <form onSubmit={submitForm} className="space-y-4">
          <div>
            <Label htmlFor="k-title">{t.knowledge.form.titleLabel}</Label>
            <Input
              id="k-title"
              required
              placeholder={t.knowledge.form.titlePlaceholder}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            {errors.title ? <FieldError>{errors.title}</FieldError> : null}
          </div>

          <div>
            <Label htmlFor="k-cat">{t.knowledge.form.categoryLabel}</Label>
            <Select
              id="k-cat"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as KnowledgeCategory })}
            >
              {KNOWLEDGE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{CATEGORY_LABELS[cat]}</option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="k-content">{t.knowledge.form.contentLabel}</Label>
            <Textarea
              id="k-content"
              rows={6}
              required
              placeholder={t.knowledge.form.contentPlaceholder}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
            {errors.content ? <FieldError>{errors.content}</FieldError> : null}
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
              {pending ? t.common.saving : editing ? t.knowledge.form.submitUpdate : t.knowledge.form.submitCreate}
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
          title={t.knowledge.deleteConfirm.title}
          body={t.knowledge.deleteConfirm.body}
          pending={pending}
        />
      )}
    </div>
  );
}
