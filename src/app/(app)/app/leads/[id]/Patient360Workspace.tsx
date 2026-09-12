/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  UserCircle,
  Phone,
  Mail,
  Calendar,
  Clock,
  MessageSquare,
  MessageCircle,
  FileText,
  Tag as TagIcon,
  CheckCircle2,
  XCircle,
  Send,
  Plus,
  Trash2,
  Edit2,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { Modal } from "@/components/ui/Dialog";
import {
  updatePatientAction,
  addPatientNoteAction,
  deletePatientNoteAction,
  addPatientTagAction,
  removePatientTagAction,
  quickSendWhatsAppAction,
  quickBookAppointmentAction,
} from "../actions";

import { useLanguage } from "@/lib/i18n/context";

function StatusBadge({ status }: { status: string }) {
  const { t } = useLanguage();
  const tones: Record<string, string> = {
    REQUESTED: "border-amber-200 bg-amber-50 text-amber-700",
    CONFIRMED: "border-emerald-200 bg-emerald-50 text-emerald-700",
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
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
        tones[status] ?? tones.REQUESTED
      }`}
    >
      {labels[status] ?? status}
    </span>
  );
}

export function Patient360Workspace({
  patientData,
  services,
  canManage,
}: {
  patientData: any;
  services: any[];
  canManage: boolean;
}) {
  const router = useRouter();
  const {
    contact,
    tags,
    notes,
    upcomingAppointments,
    pastAppointments,
    conversations,
    timeline,
    isReturning,
    stats,
  } = patientData;

  // Modals state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isMsgOpen, setIsMsgOpen] = useState(false);
  const [isAptOpen, setIsAptOpen] = useState(false);
  const [isNoteOpen, setIsNoteOpen] = useState(false);

  // Form states
  const [editForm, setEditForm] = useState({
    displayName: contact.displayName || "",
    phone: contact.phone || "",
    email: contact.email || "",
    source: contact.source || "whatsapp",
    status: contact.status || "active",
    notes: contact.notes || "",
  });
  const [msgText, setMsgText] = useState("");
  const [noteText, setNoteText] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [aptForm, setAptForm] = useState({
    serviceId: services[0]?.id || "",
    date: new Date().toISOString().slice(0, 10),
    startTime: "09:00",
    endTime: "09:30",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick Action: Edit Patient
  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canManage) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await updatePatientAction(contact.id, editForm);
    setLoading(false);
    if (res.ok) {
      setIsEditOpen(false);
      router.refresh();
    } else {
      setErrorMsg(res.error || "Failed to update patient");
    }
  }

  // Quick Action: Send WhatsApp
  async function handleMsgSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!msgText.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await quickSendWhatsAppAction(contact.id, msgText);
    setLoading(false);
    if (res.ok) {
      setMsgText("");
      setIsMsgOpen(false);
      router.refresh();
    } else {
      setErrorMsg(res.error || "Failed to send message");
    }
  }

  // Quick Action: Book Appointment
  async function handleAptSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canManage) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await quickBookAppointmentAction({
      contactId: contact.id,
      ...aptForm,
    });
    setLoading(false);
    if (res.ok) {
      setIsAptOpen(false);
      router.refresh();
    } else {
      setErrorMsg(res.error || "Failed to book appointment");
    }
  }

  // Quick Action: Add Note
  async function handleNoteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!noteText.trim() || !canManage) return;
    setLoading(true);
    setErrorMsg(null);
    const res = await addPatientNoteAction(contact.id, noteText);
    setLoading(false);
    if (res.ok) {
      setNoteText("");
      setIsNoteOpen(false);
      router.refresh();
    } else {
      setErrorMsg(res.error || "Failed to add note");
    }
  }

  // Quick Action: Add Tag
  async function handleAddTag(e: React.FormEvent) {
    e.preventDefault();
    if (!tagInput.trim() || !canManage) return;
    setLoading(true);
    const res = await addPatientTagAction(contact.id, tagInput.trim());
    setLoading(false);
    if (res.ok) {
      setTagInput("");
      router.refresh();
    }
  }

  // Quick Action: Remove Tag
  async function handleRemoveTag(tagId: string) {
    if (!canManage) return;
    await removePatientTagAction(contact.id, tagId);
    router.refresh();
  }

  // Quick Action: Delete Note
  async function handleDeleteNote(noteId: string) {
    if (!canManage) return;
    await deletePatientNoteAction(contact.id, noteId);
    router.refresh();
  }

  const activeConv = conversations.find((c: any) => c.status !== "closed") || conversations[0];

  return (
    <div className="space-y-6">
      {/* Patient Header */}
      <header className="rounded-md border border-line bg-surface p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted mb-2 font-medium">
              <Link href="/app/leads" className="hover:text-ink">
                Patients & CRM
              </Link>
              <span>/</span>
              <span className="text-ink font-semibold">{contact.displayName || contact.phone}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-ink">
                {contact.displayName || "Unknown Patient"}
              </h1>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${
                  contact.status === "active"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : contact.status === "archived"
                    ? "border-line bg-background text-muted"
                    : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
              >
                {contact.status || "lead"}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${
                  isReturning
                    ? "border-purple-200 bg-purple-50 text-purple-700"
                    : "border-blue-200 bg-blue-50 text-blue-700"
                }`}
              >
                {isReturning ? "Returning Patient" : "New Lead"}
              </span>
              {contact.source && (
                <span className="rounded-sm bg-line/40 px-2 py-0.5 text-xs font-semibold uppercase text-muted">
                  Source: {contact.source}
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
              <span className="flex items-center gap-1.5 font-mono text-ink">
                <Phone size={13} className="text-muted" /> {contact.phone}
              </span>
              {contact.email && (
                <span className="flex items-center gap-1.5 text-ink">
                  <Mail size={13} className="text-muted" /> {contact.email}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Clock size={13} /> Last Active: {new Date(contact.lastSeenAt).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Quick Actions Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {activeConv ? (
              <Link
                href={`/app/inbox?c=${activeConv.id}`}
                className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-background px-3 py-2 text-xs font-semibold text-ink shadow-sm hover:bg-surface transition-colors"
              >
                <MessageSquare size={14} className="text-navy" />
                <span>Open in Inbox</span>
                <ExternalLink size={12} className="text-muted" />
              </Link>
            ) : null}

            <button
              type="button"
              onClick={() => setIsMsgOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-600 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 transition-colors"
            >
              <Send size={14} />
              <span>Send WhatsApp</span>
            </button>

            {canManage && (
              <>
                <button
                  type="button"
                  onClick={() => setIsAptOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-navy px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-navy/90 transition-colors"
                >
                  <Calendar size={14} />
                  <span>Book Appointment</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsNoteOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink shadow-sm hover:bg-background transition-colors"
                >
                  <FileText size={14} />
                  <span>Add Note</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-surface px-3 py-2 text-xs font-semibold text-muted shadow-sm hover:text-ink hover:bg-background transition-colors"
                >
                  <Edit2 size={14} />
                  <span>Edit</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tags Row */}
        <div className="mt-4 pt-4 border-t border-line flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-muted">
            <TagIcon size={12} /> Tags:
          </span>
          {tags.map((tag: any) => (
            <span
              key={tag.id}
              className="inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium"
              style={{
                backgroundColor: `${tag.color}15`,
                color: tag.color,
                borderColor: `${tag.color}40`,
              }}
            >
              <span>{tag.name}</span>
              {canManage && (
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag.id)}
                  className="opacity-70 hover:opacity-100"
                  aria-label={`Remove tag ${tag.name}`}
                >
                  &times;
                </button>
              )}
            </span>
          ))}

          {canManage && (
            <form onSubmit={handleAddTag} className="flex items-center gap-1">
              <input
                type="text"
                placeholder="+ Add tag..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                className="h-6 w-24 rounded-sm border border-line bg-background px-2 text-[11px] text-ink outline-none focus:w-32 focus:border-navy transition-all"
              />
            </form>
          )}
        </div>
      </header>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Cols: Profile info, Appointments, Notes, Conversations */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Notes Card if present */}
          {contact.notes && (
            <section className="rounded-md border border-line bg-surface p-5 shadow-sm">
              <h2 className="text-sm font-semibold text-ink flex items-center gap-2 mb-2">
                <FileText size={15} /> Patient Summary / Medical Notes
              </h2>
              <p className="text-xs text-muted whitespace-pre-wrap leading-relaxed">
                {contact.notes}
              </p>
            </section>
          )}

          {/* Appointments Section */}
          <section className="rounded-md border border-line bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
                <Calendar size={16} /> Appointments ({stats.totalAppointments})
              </h2>
              {canManage && (
                <button
                  type="button"
                  onClick={() => setIsAptOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:underline"
                >
                  <Plus size={13} /> Book New
                </button>
              )}
            </div>

            {/* Upcoming */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                Upcoming ({upcomingAppointments.length})
              </h3>
              {upcomingAppointments.length === 0 ? (
                <p className="text-xs text-muted/70 italic py-1">No upcoming appointments scheduled.</p>
              ) : (
                <ul className="space-y-2">
                  {upcomingAppointments.map((appt: any) => (
                    <li
                      key={appt.id}
                      className="flex items-center justify-between rounded-md border border-line bg-background p-3.5 shadow-sm"
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {appt.serviceName || "Consultation"}
                        </p>
                        <p className="text-xs text-muted mt-0.5">
                          {appt.date} at {appt.startTime} – {appt.endTime}
                        </p>
                        {appt.notes && (
                          <p className="text-[11px] text-muted mt-1 italic">
                            Note: {appt.notes}
                          </p>
                        )}
                      </div>
                      <StatusBadge status={appt.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Past */}
            <div className="mt-6 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                Past Appointments ({pastAppointments.length})
              </h3>
              {pastAppointments.length === 0 ? (
                <p className="text-xs text-muted/70 italic py-1">No past appointments recorded.</p>
              ) : (
                <ul className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {pastAppointments.map((appt: any) => (
                    <li
                      key={appt.id}
                      className="flex items-center justify-between rounded-md border border-line bg-background/60 p-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-ink">
                          {appt.serviceName || "Consultation"}
                        </p>
                        <p className="text-[11px] text-muted mt-0.5">
                          {appt.date} at {appt.startTime}
                        </p>
                      </div>
                      <StatusBadge status={appt.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {/* Structured Clinical & Staff Notes Section */}
          <section className="rounded-md border border-line bg-surface p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-ink flex items-center gap-2">
                <FileText size={16} /> Staff Notes ({notes.length})
              </h2>
            </div>

            {canManage && (
              <form onSubmit={handleNoteSubmit} className="mb-4">
                <textarea
                  rows={2}
                  placeholder="Write a clinical or administrative note for this patient..."
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  className="w-full rounded-md border border-line bg-background p-2.5 text-xs text-ink outline-none placeholder:text-muted focus:border-navy"
                />
                <div className="mt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={loading || !noteText.trim()}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
                  >
                    <Plus size={13} /> Add Note
                  </button>
                </div>
              </form>
            )}

            {notes.length === 0 ? (
              <p className="text-xs text-muted/70 italic">No notes added yet for this patient.</p>
            ) : (
              <ul className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {notes.map((n: any) => (
                  <li
                    key={n.id}
                    className="rounded-md border border-line bg-background p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px] text-muted">
                      <span className="font-semibold text-ink">{n.authorName}</span>
                      <div className="flex items-center gap-2">
                        <span>{new Date(n.createdAt).toLocaleString()}</span>
                        {canManage && (
                          <button
                            type="button"
                            onClick={() => handleDeleteNote(n.id)}
                            className="text-muted hover:text-red-600 transition-colors"
                            aria-label="Delete note"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-ink whitespace-pre-wrap leading-relaxed">
                      {n.content}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Conversations Section */}
          <section className="rounded-md border border-line bg-surface p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-ink flex items-center gap-2 mb-4">
              <MessageCircle size={16} /> WhatsApp Conversations ({conversations.length})
            </h2>
            {conversations.length === 0 ? (
              <p className="text-xs text-muted/70 italic">No conversations recorded.</p>
            ) : (
              <ul className="space-y-2">
                {conversations.map((c: any) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between rounded-md border border-line bg-background p-3.5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-ink">
                          {c.status}
                        </span>
                        {c.aiEnabled ? (
                          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.2 text-[10px] font-semibold text-emerald-700">
                            AI Active
                          </span>
                        ) : (
                          <span className="rounded-full bg-navy/10 border border-navy/20 px-2 py-0.2 text-[10px] font-semibold text-navy">
                            Human Takeover
                          </span>
                        )}
                        {c.handoffRequired && (
                          <span className="rounded-full bg-red-50 border border-red-200 px-2 py-0.2 text-[10px] font-semibold text-red-700">
                            Handoff Required
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted mt-1">
                        Last message: {new Date(c.lastMessageAt).toLocaleString()}
                      </p>
                    </div>
                    <Link
                      href={`/app/inbox?c=${c.id}`}
                      className="inline-flex items-center gap-1 rounded-sm border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:bg-line/20 transition-colors"
                    >
                      Open Inbox <ExternalLink size={11} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Right Col: Unified Patient Activity Timeline */}
        <div>
          <section className="rounded-md border border-line bg-surface p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-ink flex items-center gap-2 mb-4">
              <Clock size={16} /> Unified Activity Timeline
            </h2>
            <div className="relative border-l border-line ml-3.5 pl-4 space-y-6 max-h-[700px] overflow-y-auto pr-1">
              {timeline.map((event: any) => {
                let Icon = Clock;
                if (event.type === "contact_created") Icon = UserCircle;
                else if (event.type === "appointment_created") Icon = Calendar;
                else if (event.type === "appointment_completed") Icon = CheckCircle2;
                else if (event.type === "appointment_cancelled") Icon = XCircle;
                else if (event.type === "message_inbound") Icon = MessageSquare;
                else if (event.type === "message_outbound") Icon = Send;
                else if (event.type === "note_added") Icon = FileText;
                else if (event.type === "tag_assigned") Icon = TagIcon;
                else if (event.type === "conversation_opened") Icon = MessageCircle;

                return (
                  <div key={event.id} className="relative">
                    <span className="absolute -left-[27px] flex h-6 w-6 items-center justify-center rounded-full bg-surface border border-line text-muted">
                      <Icon size={12} />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-ink">{event.title}</p>
                      <p className="text-[11px] text-muted mt-0.5 leading-relaxed" dir="auto">
                        {event.description}
                      </p>
                      <p className="text-[10px] text-muted/70 mt-1 uppercase tracking-wider">
                        {new Date(event.date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* Modal: Edit Patient */}
      <Modal open={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Patient Details">
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded bg-red-50 p-2.5 text-xs text-red-700 border border-red-200">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={editForm.displayName}
              onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
              className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Phone Number *</label>
            <input
              type="text"
              required
              value={editForm.phone}
              onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
              className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Email</label>
            <input
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
              >
                <option value="lead">Lead</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Lead Source</label>
              <select
                value={editForm.source}
                onChange={(e) => setEditForm({ ...editForm, source: e.target.value })}
                className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="website">Website</option>
                <option value="manual">Manual / Walk-in</option>
                <option value="instagram">Instagram</option>
                <option value="referral">Referral</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Summary / Medical Notes</label>
            <textarea
              rows={3}
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
              className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="rounded-sm border border-line px-3 py-1.5 text-xs font-semibold text-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-sm bg-navy px-4 py-1.5 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Send WhatsApp */}
      <Modal open={isMsgOpen} onClose={() => setIsMsgOpen(false)} title="Send WhatsApp Message">
        <form onSubmit={handleMsgSubmit} className="space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded bg-red-50 p-2.5 text-xs text-red-700 border border-red-200">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}
          <p className="text-xs text-muted">
            Send an instant WhatsApp message to <span className="font-semibold text-ink">{contact.phone}</span>.
          </p>
          <div>
            <textarea
              required
              rows={4}
              placeholder="Type your message..."
              value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
              className="w-full rounded border border-line bg-background p-2.5 text-xs text-ink outline-none focus:border-navy"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <button
              type="button"
              onClick={() => setIsMsgOpen(false)}
              className="rounded-sm border border-line px-3 py-1.5 text-xs font-semibold text-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !msgText.trim()}
              className="inline-flex items-center gap-1.5 rounded-sm bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Send size={13} /> Send Message
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Book Appointment */}
      <Modal open={isAptOpen} onClose={() => setIsAptOpen(false)} title="Book Appointment">
        <form onSubmit={handleAptSubmit} className="space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded bg-red-50 p-2.5 text-xs text-red-700 border border-red-200">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Service *</label>
            <select
              required
              value={aptForm.serviceId}
              onChange={(e) => setAptForm({ ...aptForm, serviceId: e.target.value })}
              className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.durationMinutes}m - {s.price} {s.currency})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Date *</label>
            <input
              type="date"
              required
              value={aptForm.date}
              onChange={(e) => setAptForm({ ...aptForm, date: e.target.value })}
              className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink mb-1">Start Time *</label>
              <input
                type="time"
                required
                value={aptForm.startTime}
                onChange={(e) => setAptForm({ ...aptForm, startTime: e.target.value })}
                className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink mb-1">End Time *</label>
              <input
                type="time"
                required
                value={aptForm.endTime}
                onChange={(e) => setAptForm({ ...aptForm, endTime: e.target.value })}
                className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-ink mb-1">Notes (Optional)</label>
            <textarea
              rows={2}
              value={aptForm.notes}
              onChange={(e) => setAptForm({ ...aptForm, notes: e.target.value })}
              className="w-full rounded border border-line bg-background px-3 py-1.5 text-xs text-ink outline-none focus:border-navy"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <button
              type="button"
              onClick={() => setIsAptOpen(false)}
              className="rounded-sm border border-line px-3 py-1.5 text-xs font-semibold text-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-sm bg-navy px-4 py-1.5 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
            >
              Confirm Booking
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Note */}
      <Modal open={isNoteOpen} onClose={() => setIsNoteOpen(false)} title="Add Staff Note">
        <form onSubmit={handleNoteSubmit} className="space-y-4">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded bg-red-50 p-2.5 text-xs text-red-700 border border-red-200">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}
          <div>
            <textarea
              required
              rows={4}
              placeholder="Enter note..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="w-full rounded border border-line bg-background p-2.5 text-xs text-ink outline-none focus:border-navy"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-line">
            <button
              type="button"
              onClick={() => setIsNoteOpen(false)}
              className="rounded-sm border border-line px-3 py-1.5 text-xs font-semibold text-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !noteText.trim()}
              className="rounded-sm bg-navy px-4 py-1.5 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
            >
              Save Note
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
