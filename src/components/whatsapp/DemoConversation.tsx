"use client";

import { Check, Play, RotateCcw } from "lucide-react";
import {
  deriveChatState,
  useChatTimeline,
  type ChatEvent,
} from "@/lib/useChatTimeline";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { ConfirmationBanner, QuickReplies } from "./QuickReplies";
import { WhatsAppFrame } from "./WhatsAppFrame";
import { useLanguage } from "@/lib/i18n/context";

const EVENTS_AR: ChatEvent[] = [
  { t: 0, k: "msg", side: "in", text: "السلام عليكم، عندكم تقويم؟" },
  { t: 800, k: "typing" },
  {
    t: 1500,
    k: "msg",
    side: "out",
    text: "وعليكم السلام 👋\nأكيد. يسعدنا مساعدتك.\nهل تفضل معرفة أنواع التقويم أو حجز موعد مع الطبيب؟",
  },
  { t: 2300, k: "quick", options: ["معرفة الأنواع", "حجز موعد"] },
  { t: 3100, k: "select", index: 1 },
  { t: 3500, k: "msg", side: "in", text: "حجز موعد" },
  { t: 3800, k: "typing" },
  {
    t: 4500,
    k: "msg",
    side: "out",
    text: "تمامًا 🌷 أي فرع من فروع العيادة يناسبك؟",
  },
  {
    t: 5300,
    k: "quick",
    options: ["العليا", "الملقا", "النرجس", "الياسمين"],
  },
  { t: 6100, k: "select", index: 0 },
  { t: 6500, k: "msg", side: "in", text: "العليا" },
  { t: 6800, k: "typing" },
  { t: 7500, k: "msg", side: "out", text: "متى يناسبك الموعد؟" },
  {
    t: 8300,
    k: "quick",
    options: ["اليوم", "غدًا", "لاحقًا هذا الأسبوع"],
  },
  { t: 9100, k: "select", index: 1 },
  { t: 9500, k: "msg", side: "in", text: "غدًا" },
  { t: 9800, k: "typing" },
  {
    t: 10500,
    k: "msg",
    side: "out",
    text: "سجّلت طلب الحجز:\nتقويم · فرع العليا · غدًا\nسيؤكد الفريق الموعد قريبًا ✓",
  },
  { t: 11300, k: "confirm", text: "تم استلام طلب الموعد بنجاح ✓" },
];

const EVENTS_EN: ChatEvent[] = [
  { t: 0, k: "msg", side: "in", text: "Hi, do you offer orthodontics / braces?" },
  { t: 800, k: "typing" },
  {
    t: 1500,
    k: "msg",
    side: "out",
    text: "Hello 👋 We'd be happy to help!\nWould you like to explore options or schedule a consultation with the doctor?",
  },
  { t: 2300, k: "quick", options: ["Explore options", "Book appointment"] },
  { t: 3100, k: "select", index: 1 },
  { t: 3500, k: "msg", side: "in", text: "Book appointment" },
  { t: 3800, k: "typing" },
  {
    t: 4500,
    k: "msg",
    side: "out",
    text: "Wonderful 🌷 Which branch works best for you?",
  },
  {
    t: 5300,
    k: "quick",
    options: ["Olaya", "Malqa", "Narjis", "Yasmin"],
  },
  { t: 6100, k: "select", index: 0 },
  { t: 6500, k: "msg", side: "in", text: "Olaya" },
  { t: 6800, k: "typing" },
  { t: 7500, k: "msg", side: "out", text: "What day suits you best?" },
  {
    t: 8300,
    k: "quick",
    options: ["Today", "Tomorrow", "Later this week"],
  },
  { t: 9100, k: "select", index: 1 },
  { t: 9500, k: "msg", side: "in", text: "Tomorrow" },
  { t: 9800, k: "typing" },
  {
    t: 10500,
    k: "msg",
    side: "out",
    text: "Booking request saved:\nBraces · Olaya Branch · Tomorrow\nOur team will confirm your slot shortly ✓",
  },
  { t: 11300, k: "confirm", text: "Appointment request received ✓" },
];

export function DemoConversation() {
  const { locale, t } = useLanguage();
  const d = t.marketing.subpages.demo;
  const events = locale === "ar" ? EVENTS_AR : EVENTS_EN;

  const timeline = useChatTimeline(events, { loop: false, autoStart: false });
  const { messages, typing, quick, selectedIndex, confirmText } = deriveChatState(
    events,
    timeline.tick
  );

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-14">
      <div>
        <div className="relative mx-auto max-w-[380px]">
          <WhatsAppFrame>
            {messages.map((m, i) => (
              <MessageBubble
                key={i}
                side={m.side}
                text={m.text}
                time={m.time}
                checked={m.side === "out"}
              />
            ))}
            {typing ? <TypingIndicator /> : null}
            {quick ? <QuickReplies options={quick} selected={selectedIndex} /> : null}
            {confirmText ? <ConfirmationBanner text={confirmText} /> : null}
          </WhatsAppFrame>

          {!timeline.started ? (
            <div className="absolute inset-0 z-10 grid place-items-center rounded-md bg-[#efeae2]/95">
              <button
                type="button"
                onClick={timeline.start}
                className="inline-flex h-12 items-center gap-2 rounded-sm bg-navy px-6 font-semibold text-white transition-all duration-200 hover:-translate-y-px hover:shadow-lift"
              >
                <Play size={16} aria-hidden />
                {d.startConversation}
              </button>
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted">
          {timeline.started ? (
            <button
              type="button"
              onClick={timeline.reset}
              className="inline-flex items-center gap-1.5 font-medium text-ink transition-colors hover:text-success"
            >
              <RotateCcw size={13} aria-hidden />
              {d.replay}
            </button>
          ) : null}
          <span>{d.disclaimer}</span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-sm lg:mx-0">
        <div className="rounded-md border border-line bg-surface p-6 shadow-float md:p-7">
          <h3 className="text-lg font-semibold text-ink">{d.checksTitle}</h3>
          <ul className="mt-5 space-y-3.5">
            {d.checks.map((label, i) => {
              const at = [3, 3, 16, 16, events.length][i] ?? 3;
              const passed = timeline.tick >= at;
              return (
                <li key={i} className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[11px] font-semibold transition-colors duration-300 ${
                      passed
                        ? "border-transparent bg-success text-white"
                        : "border-line text-muted"
                    }`}
                  >
                    {passed ? <Check size={14} /> : i + 1}
                  </span>
                  <span
                    className={`text-sm font-medium transition-colors duration-300 ${
                      passed ? "text-ink" : "text-muted"
                    }`}
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-muted">
          {d.summary}
        </p>
      </div>
    </div>
  );
}
