/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Send, UserCircle, MessageCircle, AlertTriangle, CheckCircle2, ChevronRight, XCircle } from "lucide-react";
import { sendMessageAction, updateConversationStatus } from "./actions";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n/context";

function ConversationStatusBadge({ status }: { status: string }) {
  const { t } = useLanguage();
  const tones: Record<string, string> = {
    open: "border-success/25 bg-success/10 text-success",
    pending_handoff: "border-amber-200 bg-amber-50 text-amber-700",
    closed: "border-line bg-background text-muted",
  };
  const labels: Record<string, string> = {
    open: t.inbox.filters.open,
    pending_handoff: t.inbox.filters.needsStaff,
    closed: t.inbox.filters.closed,
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${tones[status] ?? tones.open}`}>
      {labels[status] ?? status.replace("_", " ")}
    </span>
  );
}

function HandoffBadge({ required, priority }: { required: boolean, priority?: string | null }) {
  const { t } = useLanguage();
  if (!required) return null;
  const p = priority === "emergency" ? "bg-red-100 text-red-700 border-red-200" : "bg-amber-100 text-amber-700 border-amber-200";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${p}`}>
      <AlertTriangle size={10} />
      {priority === "emergency" ? t.inbox.badges.humanEmergency : t.inbox.badges.humanNeeded}
    </span>
  );
}

export function InboxWorkspace({ 
  conversations, 
  activeDetails, 
  activeId, 
  search, 
  statusFilter,
  canReply
}: any) {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const [query, setQuery] = useState(search);
  const [filter, setFilter] = useState(statusFilter);
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
  }, [activeDetails?.messages]);

  function updateParams(newQuery: string, newFilter: string, newId: string | null) {
    const params = new URLSearchParams();
    if (newQuery) params.set("search", newQuery);
    if (newFilter && newFilter !== "all") params.set("status", newFilter);
    if (newId) params.set("c", newId);
    router.push(`/app/inbox?${params.toString()}`);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !activeId || !canReply) return;
    setPending(true);
    const res = await sendMessageAction(activeId, text);
    if (res.ok) {
      setText("");
    } else {
      alert(t.inbox.messages.failedToSend + (res.error ? `: ${res.error}` : ""));
    }
    setPending(false);
  }

  async function handleTakeover() {
    if (!activeId || !canReply) return;
    setPending(true);
    await updateConversationStatus(activeId, { aiEnabled: false, handoffRequired: false });
    setPending(false);
  }

  async function handleReturnToAI() {
    if (!activeId || !canReply) return;
    setPending(true);
    await updateConversationStatus(activeId, { aiEnabled: true });
    setPending(false);
  }

  async function handleClose() {
    if (!activeId || !canReply) return;
    setPending(true);
    await updateConversationStatus(activeId, { status: "closed", aiEnabled: true, handoffRequired: false });
    setPending(false);
  }

  return (
    <>
      {/* Left Panel: Conversation List */}
      <div className="flex w-80 shrink-0 flex-col border-e border-line bg-surface">
        <div className="flex flex-col gap-3 border-b border-line p-4">
          <div className="relative">
            <Search size={14} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
            <input 
              type="text" 
              placeholder={t.inbox.searchPlaceholder} 
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && updateParams(query, filter, activeId)}
              className="h-9 w-full rounded-sm border border-line bg-background ps-8 pe-3 text-sm outline-none focus:border-navy"
            />
          </div>
          <div className="flex items-center gap-2">
            <select 
              value={filter}
              onChange={e => {
                setFilter(e.target.value);
                updateParams(query, e.target.value, activeId);
              }}
              className="h-8 flex-1 rounded-sm border border-line bg-background px-2 text-xs outline-none focus:border-navy"
            >
              <option value="all">{t.inbox.filters.all}</option>
              <option value="open">{t.inbox.filters.open}</option>
              <option value="pending_handoff">{t.inbox.filters.needsStaff}</option>
              <option value="closed">{t.inbox.filters.closed}</option>
            </select>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted">{t.inbox.noConversations}</div>
          ) : (
            <ul className="divide-y divide-line/60">
              {conversations.map((c: any) => (
                <li key={c.id}>
                  <button 
                    onClick={() => updateParams(query, filter, c.id)}
                    className={`w-full text-start p-4 transition-colors hover:bg-background ${activeId === c.id ? "bg-background border-s-2 border-navy" : "border-s-2 border-transparent"}`}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <span className="font-semibold text-ink text-sm truncate pe-2">{c.contactName}</span>
                      <span className="text-[10px] text-muted whitespace-nowrap" dir="ltr">{new Date(c.lastMessageAt).toLocaleDateString(locale === "ar" ? "ar-SA" : "en-GB")}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <ConversationStatusBadge status={c.status} />
                      <HandoffBadge required={c.handoffRequired} priority={c.handoffPriority} />
                    </div>
                    <p className="text-xs text-muted font-mono" dir="ltr">{c.contactPhone}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Center Panel: Timeline & Chat */}
      <div className="flex flex-1 flex-col bg-background relative">
        {activeDetails ? (
          <>
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface px-6 shadow-2xs z-10">
              <div className="flex items-center gap-3">
                <h2 className="font-semibold text-ink">{activeDetails.contact.displayName || activeDetails.contact.phone}</h2>
                {!activeDetails.conversation.aiEnabled ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-navy/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy">
                    <UserCircle size={12} /> {t.common.roles.staff}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-success">
                    {t.nav.ai}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {canReply && (
                  <>
                    {activeDetails.conversation.aiEnabled ? (
                      <button onClick={handleTakeover} disabled={pending} className="h-8 rounded-sm bg-navy px-3 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50 transition-colors">
                        {t.inbox.actions.takeover}
                      </button>
                    ) : (
                      <button onClick={handleReturnToAI} disabled={pending} className="h-8 rounded-sm border border-line bg-background px-3 text-xs font-semibold text-ink hover:bg-surface disabled:opacity-50 transition-colors">
                        {t.inbox.actions.returnToAI}
                      </button>
                    )}
                    {activeDetails.conversation.status !== "closed" && (
                      <button onClick={handleClose} disabled={pending} className="h-8 rounded-sm border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50 flex items-center gap-1 transition-colors">
                        <XCircle size={14} /> {t.inbox.actions.closeChat}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {activeDetails.messages.map((m: any) => {
                const isOutbound = m.direction === "outbound";
                const isAi = m.senderType === "ai";
                return (
                  <div key={m.id} className={`flex flex-col ${isOutbound ? "items-end" : "items-start"}`}>
                    <div className={`max-w-[75%] rounded-md px-4 py-2.5 text-sm shadow-2xs ${isOutbound ? (isAi ? "bg-navy/10 text-navy rounded-te-none" : "bg-navy text-white rounded-te-none") : "bg-surface border border-line text-ink rounded-ts-none"}`}>
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-muted">
                      {isOutbound && <span>{isAi ? t.inbox.messages.aiResponse : t.inbox.messages.staffReply}</span>}
                      <span dir="ltr">{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      {isOutbound && m.status === 'sent' && <CheckCircle2 size={10} className="text-success" />}
                      {isOutbound && m.status === 'failed' && <span title={m.providerError}><AlertTriangle size={10} className="text-red-500" /></span>}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <div className="shrink-0 border-t border-line bg-surface p-4">
              <form onSubmit={handleSend} className="relative flex items-end gap-2">
                <textarea 
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(e);
                    }
                  }}
                  placeholder={t.inbox.inputPlaceholder}
                  rows={2}
                  className="flex-1 resize-none rounded-sm border border-line bg-background p-3 text-sm outline-none placeholder:text-muted focus:border-navy"
                  disabled={!canReply}
                />
                <button 
                  type="submit" 
                  disabled={!text.trim() || !canReply || pending}
                  className="h-10 rounded-sm bg-navy px-4 font-semibold text-white hover:bg-navy/90 disabled:opacity-50 transition-colors flex items-center gap-1.5"
                >
                  <Send size={15} />
                  <span>{t.inbox.send}</span>
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-muted">
            <MessageCircle size={32} className="mb-2 opacity-30" />
            <p className="text-sm font-medium">{t.inbox.selectConversation}</p>
          </div>
        )}
      </div>

      {/* Right Panel: Patient Context */}
      {activeDetails && (
        <aside className="hidden w-72 shrink-0 flex-col border-s border-line bg-surface p-4 xl:flex overflow-y-auto">
          <div className="flex items-center gap-3 border-b border-line pb-4">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-navy/10 text-navy font-bold text-sm">
              {activeDetails.contact.displayName ? activeDetails.contact.displayName[0]?.toUpperCase() : "?"}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-ink text-sm truncate">{activeDetails.contact.displayName || t.crm.unknownPatient}</h3>
              <p className="text-xs text-muted font-mono" dir="ltr">{activeDetails.contact.phone}</p>
            </div>
          </div>

          <div className="mt-4 space-y-4 text-xs">
            <div>
              <span className="font-semibold text-muted uppercase tracking-wider block mb-1">{t.inbox.patientContext.status}</span>
              <span className="capitalize text-ink font-medium">{activeDetails.contact.status || t.crm.lead}</span>
            </div>

            <div>
              <span className="font-semibold text-muted uppercase tracking-wider block mb-1">{t.crm.columns.tags}</span>
              <div className="flex flex-wrap gap-1">
                {activeDetails.tags?.length > 0 ? (
                  activeDetails.tags.map((tag: any) => (
                    <span key={tag.id} className="rounded px-1.5 py-0.5 text-[10px] font-medium" style={{ backgroundColor: `${tag.color}15`, color: tag.color }}>
                      {tag.name}
                    </span>
                  ))
                ) : (
                  <span className="text-muted/60">{t.common.none}</span>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-line">
              <Link
                href={`/app/leads/${activeDetails.contact.id}`}
                className="flex items-center justify-between text-navy font-semibold hover:underline"
              >
                <span>{t.inbox.patientContext.viewProfile}</span>
                <ChevronRight size={14} className="rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
