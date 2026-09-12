"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import type { ContentStatus, FaqItem } from "@/lib/types";
import { ConfirmDialog, Modal } from "@/components/ui/Dialog";
import { FieldError, Input, Label, Textarea } from "@/components/ui/Form";
import { ListToolbar, Notice, StatusBadge } from "@/components/app/ListToolbar";
import { AiPreviewModal } from "@/components/app/AiPreviewModal";
import { EmptyState } from "@/components/ui/EmptyState";
import { useLanguage } from "@/lib/i18n/context";

interface FormState {
  question: string;
  answer: string;
  status: ContentStatus;
}

const emptyForm: FormState = { question: "", answer: "", status: "draft" };

export function FaqsManager({ items, canManage }: { items: FaqItem[]; canManage: boolean }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<FaqItem | null>(null);
  const [previewing, setPreviewing] = useState<FaqItem | null>(null);
  const [deleting, setDeleting] = useState<FaqItem | null>(null);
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
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [items, query, statusFilter]);

  function openEdit(item: FaqItem) {
    setForm({ question: item.question, answer: item.answer, status: item.status });
    setErrors({});
    setEditing(item);
  }

  async function submitForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!creating && !editing) return;
    setPending(true);
    setErrors({});
    try {
      const response = await fetch(editing ? `/api/faqs/${editing.id}` : "/api/faqs", {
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
      setNotice({ tone: "success", message: editing ? t.faqs.notices.updated : t.faqs.notices.created });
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
      const response = await fetch(`/api/faqs/${deleting.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) {
        setDeleting(null);
        setNotice({ tone: "error", message: result.error ?? t.common.error });
        return;
      }
      setDeleting(null);
      setNotice({ tone: "success", message: t.faqs.notices.deleted });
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
        searchPlaceholder={t.faqs.searchPlaceholder}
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
              <span>{t.faqs.addFaq}</span>
            </button>
          ) : null
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          title={t.faqs.noFaqs}
          body={query ? t.crm.noMatchingBody : t.faqs.subtitle}
        />
      ) : (
        <div className="overflow-x-auto rounded-md border border-line bg-surface shadow-float">
          <table className="w-full text-start text-sm">
            <thead className="bg-background border-b border-line text-xs font-semibold text-muted">
              <tr>
                <th className="px-4 py-3 text-start">{t.faqs.columns.question}</th>
                <th className="px-4 py-3 text-start">{t.faqs.form.answerLabel}</th>
                <th className="px-4 py-3 text-start">{t.common.status}</th>
                <th className="px-4 py-3 text-end">{t.faqs.columns.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {filtered.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-background/50">
                  <td className="px-4 py-3.5 font-semibold text-ink max-w-xs">{item.question}</td>
                  <td className="px-4 py-3.5 text-xs text-muted max-w-md">{item.answer}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-4 py-3.5 text-end">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setPreviewing(item)}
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

      {/* Preview Modal */}
      {previewing && (
        <AiPreviewModal
          patientText={previewing.question}
          aiText={previewing.answer}
          open={Boolean(previewing)}
          onClose={() => setPreviewing(null)}
        />
      )}

      {/* Edit / Create Modal */}
      <Modal
        open={creating || Boolean(editing)}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        title={editing ? t.faqs.form.editTitle : t.faqs.form.newTitle}
        wide
      >
        <form onSubmit={submitForm} className="space-y-4">
          <div>
            <Label htmlFor="f-q">{t.faqs.form.questionLabel}</Label>
            <Input
              id="f-q"
              required
              placeholder={t.faqs.form.questionPlaceholder}
              value={form.question}
              onChange={(e) => setForm({ ...form, question: e.target.value })}
            />
            {errors.question ? <FieldError>{errors.question}</FieldError> : null}
          </div>

          <div>
            <Label htmlFor="f-a">{t.faqs.form.answerLabel}</Label>
            <Textarea
              id="f-a"
              rows={4}
              required
              placeholder={t.faqs.form.answerPlaceholder}
              value={form.answer}
              onChange={(e) => setForm({ ...form, answer: e.target.value })}
            />
            {errors.answer ? <FieldError>{errors.answer}</FieldError> : null}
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
              {pending ? t.common.saving : editing ? t.faqs.form.submitUpdate : t.faqs.form.submitCreate}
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
          title={t.faqs.deleteConfirm.title}
          body={t.faqs.deleteConfirm.body}
          pending={pending}
        />
      )}
    </div>
  );
}
