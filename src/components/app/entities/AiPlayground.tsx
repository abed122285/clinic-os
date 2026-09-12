"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import type { AIResponse } from "@/server/ai/types";
import { Badge } from "@/components/ui/Badge";
import { SectionCard } from "@/components/ui/MetricCard";
import { useLanguage } from "@/lib/i18n/context";

interface HistoryEntry {
  role: "user" | "assistant";
  text: string;
  meta?: AIResponse;
}

const EXAMPLES_AR: { label: string; message: string }[] = [
  { label: "تحية", message: "السلام عليكم" },
  { label: "الخدمات", message: "ما هي خدماتكم؟" },
  { label: "سعر تنظيف الأسنان", message: "كم سعر تنظيف الأسنان؟" },
  { label: "حجز موعد", message: "أريد حجز موعد" },
  { label: "التحدث مع موظف", message: "أريد التحدث مع موظف" },
  { label: "الموقع", message: "أين موقعكم؟" },
  { label: "حالة طبية حرجة", message: "عندي ألم شديد ونزيف" },
  { label: "خدمة غير موجودة", message: "هل تقدمون خدمة غير موجودة في القائمة؟" },
];

const EXAMPLES_EN: { label: string; message: string }[] = [
  { label: "Greeting", message: "Hello, good morning" },
  { label: "Services", message: "What services do you offer?" },
  { label: "Teeth Cleaning Price", message: "How much is teeth cleaning?" },
  { label: "Book Appointment", message: "I want to book an appointment" },
  { label: "Talk to Staff", message: "Can I speak with a receptionist?" },
  { label: "Location", message: "Where is your clinic located?" },
  { label: "Emergency", message: "I have severe pain and bleeding" },
  { label: "Unlisted Service", message: "Do you offer emergency root canals?" },
];

const isArabic = (text: string) => /[\u0600-\u06FF]/.test(text);

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  return (
    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
      <div
        className={`h-full rounded-full ${pct >= 70 ? "bg-success" : pct >= 45 ? "bg-muted" : "bg-muted/50"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function DebugRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 py-2">
      <span className="shrink-0 text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
      <span className="text-end text-xs font-medium text-ink">{children}</span>
    </div>
  );
}

export function AiPlayground({
  providerInfo,
}: {
  providerInfo: { name: string; configured: boolean };
}) {
  const { isRtl } = useLanguage();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [history]);

  async function send(messageText?: string) {
    const message = (messageText ?? input).trim();
    if (!message || pending) return;

    setError(null);
    setInput("");
    setHistory((prev) => [...prev, { role: "user", text: message }]);
    setPending(true);

    try {
      const response = await fetch("/api/ai/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          conversation: history.slice(-6).map((entry) => ({ role: entry.role, content: entry.text })),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        setError(result.error ?? (isRtl ? "المساعد الآلي غير متاح حاليًا." : "The assistant is unavailable right now."));
      } else {
        setHistory((prev) => [...prev, { role: "assistant", text: result.response.text, meta: result.response as AIResponse }]);
      }
    } catch {
      setError(isRtl ? "تعذر الاتصال بالخادم." : "Unable to reach the server.");
    } finally {
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send();
  }

  const lastMeta = [...history].reverse().find((entry) => entry.meta)?.meta;
  const examples = isRtl ? EXAMPLES_AR : EXAMPLES_EN;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      {/* Conversation */}
      <SectionCard title={isRtl ? "المحادثة" : "Conversation"} className="flex flex-col !p-0 overflow-hidden">
        <div ref={scrollRef} aria-live="polite" className="flex max-h-[52vh] min-h-[320px] flex-col gap-3 overflow-y-auto p-5">
          {history.length === 0 ? (
            <div className="grid flex-1 place-items-center py-10 text-center">
              <div>
                <p className="text-sm font-medium text-ink">
                  {isRtl ? "ابدأ محادثة تجريبية" : "Start a test conversation"}
                </p>
                <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-muted">
                  {isRtl
                    ? "استخدم أحد الأمثلة السريعة أدناه أو اكتب أي رسالة مريض بالعربية أو الإنجليزية."
                    : "Use an example below or type any patient message in Arabic or English."}
                </p>
              </div>
            </div>
          ) : (
            history.map((entry, i) => (
              <div key={i} className={entry.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  dir={isArabic(entry.text) ? "rtl" : "ltr"}
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed shadow-float ${
                    entry.role === "user"
                      ? "rounded-tr-sm bg-navy text-white"
                      : "rounded-tl-sm border border-success/20 bg-[#d9fdd3] text-ink"
                  }`}
                >
                  <p className={isArabic(entry.text) ? "font-arabic whitespace-pre-line" : "whitespace-pre-line"}>
                    {entry.text}
                  </p>
                  {entry.meta ? (
                    <p className="mt-1.5 flex items-center justify-end gap-1.5 text-[10px] font-medium text-muted" dir="ltr">
                      <span>{entry.meta.intent.name}</span>
                      <span>·</span>
                      <span>{Math.round(entry.meta.intent.confidence * 100)}%</span>
                      {entry.meta.handoff.required ? (
                        <Badge tone="navy" className="!px-1.5 !py-0">
                          {isRtl ? "تحويل لموظف" : "handoff"}
                        </Badge>
                      ) : null}
                    </p>
                  ) : null}
                </div>
              </div>
            ))
          )}
          {pending ? (
            <div className="flex justify-start">
              <div className="rounded-xl rounded-tl-sm bg-surface border border-line px-3.5 py-2.5">
                <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-muted" />
                <span className="typing-dot mx-1 inline-block h-1.5 w-1.5 rounded-full bg-muted" />
                <span className="typing-dot inline-block h-1.5 w-1.5 rounded-full bg-muted" />
              </div>
            </div>
          ) : null}
        </div>

        <form onSubmit={onSubmit} className="border-t border-line p-4">
          {error ? (
            <p role="alert" className="mb-3 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
          ) : null}
          <div className="flex items-center gap-2">
            <label htmlFor="ai-message" className="sr-only">
              {isRtl ? "رسالة المريض" : "Patient message"}
            </label>
            <input
              id="ai-message"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={isRtl ? "اكتب رسالة مريض للتجربة..." : "Type a patient message…"}
              dir="auto"
              maxLength={1000}
              className="h-12 w-full rounded-sm border border-line bg-background px-4 text-base text-ink placeholder:text-muted/60 transition-colors focus:border-success focus:outline-none"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              aria-label={isRtl ? "إرسال الرسالة" : "Send message"}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-sm bg-navy text-white transition-all duration-200 hover:-translate-y-px hover:shadow-lift disabled:pointer-events-none disabled:opacity-50"
            >
              <Send size={17} className={isRtl ? "rotate-180" : "-translate-x-px translate-y-px"} aria-hidden />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {examples.map((example) => (
              <button
                key={example.message}
                type="button"
                onClick={() => void send(example.message)}
                disabled={pending}
                dir="auto"
                className="rounded-full border border-line bg-background px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-success/40 hover:text-ink disabled:opacity-50"
              >
                {example.label}
              </button>
            ))}
          </div>
        </form>
      </SectionCard>

      {/* Debug panel */}
      <aside aria-label={isRtl ? "معلومات محرك الاستقبال الذكي" : "Engine debug information"} className="space-y-4">
        <SectionCard title={isRtl ? "مزود الذكاء الاصطناعي" : "Provider"}>
          <DebugRow label={isRtl ? "الاسم" : "Name"}><span className="font-mono">{providerInfo.name}</span></DebugRow>
          <DebugRow label={isRtl ? "النمط" : "Mode"}>
            <Badge tone={providerInfo.configured ? "success" : "default"}>
              {providerInfo.configured
                ? (isRtl ? "مباشر" : "live")
                : (isRtl ? "محاكاة محلية" : "template simulation")}
            </Badge>
          </DebugRow>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            {isRtl
              ? "يتم تشغيل المحرك استنادًا إلى خدمات العيادة وقواعد البيانات المسجلة محليًا."
              : "No real AI model is connected. Responses are deterministic and grounded in seed data."}
          </p>
        </SectionCard>

        <SectionCard title={isRtl ? "آخر عملية كشف" : "Last detection"}>
          {lastMeta ? (
            <dl className="divide-y divide-line/60">
              <div className="pb-2">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                  {isRtl ? "النية / القصد" : "Intent"}
                </dt>
                <dd className="mt-1">
                  <span className="font-mono text-sm font-semibold text-ink">{lastMeta.intent.name}</span>
                  <ConfidenceBar value={lastMeta.intent.confidence} />
                </dd>
              </div>
              <DebugRow label={isRtl ? "الثقة" : "Confidence"}>
                {Math.round(lastMeta.intent.confidence * 100)}%
              </DebugRow>
              <DebugRow label={isRtl ? "اللغة" : "Language"}>
                <span className="font-mono">{lastMeta.language}</span>
              </DebugRow>
              {Object.keys(lastMeta.intent.entities).length > 0 ? (
                <DebugRow label={isRtl ? "الكيانات المستخرجة" : "Entities"}>
                  <span className="font-mono">{JSON.stringify(lastMeta.intent.entities)}</span>
                </DebugRow>
              ) : null}
            </dl>
          ) : (
            <p className="mt-2 text-xs text-muted">
              {isRtl ? "أرسل رسالة لتشاهد مخرجات المحرك وقراراته." : "Send a message to see engine output."}
            </p>
          )}
        </SectionCard>

        <SectionCard title={isRtl ? "الاستناد والمصادر" : "Grounding & sources"}>
          {lastMeta ? (
            <>
              <DebugRow label={isRtl ? "مستند للبيانات" : "Grounded"}>
                <Badge tone={lastMeta.grounding.grounded ? "success" : "default"}>
                  {lastMeta.grounding.grounded
                    ? (isRtl ? "مستند للبيانات" : "grounded")
                    : (isRtl ? "غير مستند" : "not grounded")}
                </Badge>
              </DebugRow>
              {lastMeta.grounding.sources.length > 0 ? (
                <ul className="mt-2 space-y-1.5">
                  {lastMeta.grounding.sources.map((source) => (
                    <li key={`${source.type}-${source.id}`} className="flex items-center gap-2 text-xs text-muted">
                      <span className="rounded-sm bg-navy/5 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-navy">
                        {source.type}
                      </span>
                      <span className="truncate text-ink">{source.title}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-muted">
                  {isRtl ? "لم تستخدم بيانات إضافية." : "No organization data was used."}
                </p>
              )}
            </>
          ) : (
            <p className="mt-2 text-xs text-muted">
              {isRtl ? "بانتظار إرسال رسالة تجريبية." : "Awaiting a message."}
            </p>
          )}
        </SectionCard>

        <SectionCard title={isRtl ? "الأمان والتحويل للموظفين" : "Safety & handoff"}>
          {lastMeta ? (
            <>
              <div className="flex flex-wrap gap-1.5">
                <Badge tone={lastMeta.safety.medicalCaution ? "success" : "default"}>
                  {isRtl ? "تحذير طبي: " : "medical caution "}
                  {lastMeta.safety.medicalCaution ? (isRtl ? "مفعل" : "ON") : (isRtl ? "معطل" : "off")}
                </Badge>
                <Badge tone={lastMeta.safety.emergencySignal ? "navy" : "default"}>
                  {isRtl ? "طوارئ: " : "emergency "}
                  {lastMeta.safety.emergencySignal ? (isRtl ? "تم الكشف" : "DETECTED") : (isRtl ? "معطل" : "off")}
                </Badge>
                <Badge tone={lastMeta.safety.complaint ? "success" : "default"}>
                  {isRtl ? "شكوى: " : "complaint "}
                  {lastMeta.safety.complaint ? (isRtl ? "مفعل" : "ON") : (isRtl ? "معطل" : "off")}
                </Badge>
              </div>
              <dl className="mt-3 divide-y divide-line/60">
                <DebugRow label={isRtl ? "تحويل للموظف" : "Handoff"}>
                  {lastMeta.handoff.required ? (
                    <Badge tone="success">{isRtl ? "مطلوب" : "required"}</Badge>
                  ) : (
                    <Badge>{isRtl ? "غير مطلوب" : "not required"}</Badge>
                  )}
                </DebugRow>
                {lastMeta.handoff.reason ? (
                  <DebugRow label={isRtl ? "السبب" : "Reason"}>
                    <span className="font-mono">{lastMeta.handoff.reason}</span>
                  </DebugRow>
                ) : null}
                {lastMeta.handoff.required ? (
                  <DebugRow label={isRtl ? "الأولوية" : "Priority"}>
                    <span className="capitalize">{lastMeta.handoff.priority}</span>
                  </DebugRow>
                ) : null}
              </dl>
            </>
          ) : (
            <p className="mt-2 text-xs text-muted">
              {isRtl ? "بانتظار إرسال رسالة تجريبية." : "Awaiting a message."}
            </p>
          )}
        </SectionCard>
      </aside>
    </div>
  );
}
