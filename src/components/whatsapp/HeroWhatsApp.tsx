"use client";

import { useEffect, useRef } from "react";
import {
  deriveChatState,
  useChatTimeline,
  type ChatEvent,
} from "@/lib/useChatTimeline";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { QuickReplies } from "./QuickReplies";
import { WhatsAppFrame } from "./WhatsAppFrame";
import { useLanguage } from "@/lib/i18n/context";

const EVENTS_AR: ChatEvent[] = [
  { t: 0, k: "msg", side: "in", text: "السلام عليكم، عندكم تقويم؟" },
  { t: 900, k: "typing" },
  {
    t: 1600,
    k: "msg",
    side: "out",
    text: "وعليكم السلام 🌷 أكيد، يسعدنا مساعدتك.\nهل تفضل معرفة الخيارات؟",
  },
  { t: 2400, k: "quick", options: ["تقويم", "زراعة", "تجميل"] },
  { t: 3200, k: "select", index: 0 },
  { t: 3600, k: "msg", side: "in", text: "تقويم" },
  { t: 3900, k: "typing" },
  {
    t: 4600,
    k: "msg",
    side: "out",
    text: "أهلاً بك 🌷 هل تفضّل التقويم للأطفال أم للبالغين؟",
  },
  { t: 5400, k: "quick", options: ["للأطفال", "للبالغين"] },
  { t: 6200, k: "select", index: 1 },
  { t: 6600, k: "msg", side: "in", text: "للبالغين" },
  { t: 6900, k: "typing" },
  {
    t: 7600,
    k: "msg",
    side: "out",
    text: "سأساعدك الآن في اختيار الفرع والموعد المناسب ✓",
  },
];

const EVENTS_EN: ChatEvent[] = [
  { t: 0, k: "msg", side: "in", text: "Hello, do you offer orthodontics / braces?" },
  { t: 900, k: "typing" },
  {
    t: 1600,
    k: "msg",
    side: "out",
    text: "Hello 🌷 Yes, we'd love to help!\nWould you like to explore orthodontic options?",
  },
  { t: 2400, k: "quick", options: ["Braces", "Implants", "Cosmetics"] },
  { t: 3200, k: "select", index: 0 },
  { t: 3600, k: "msg", side: "in", text: "Braces" },
  { t: 3900, k: "typing" },
  {
    t: 4600,
    k: "msg",
    side: "out",
    text: "Welcome 🌷 Are you looking for pediatric or adult orthodontics?",
  },
  { t: 5400, k: "quick", options: ["Children", "Adults"] },
  { t: 6200, k: "select", index: 1 },
  { t: 6600, k: "msg", side: "in", text: "Adults" },
  { t: 6900, k: "typing" },
  {
    t: 7600,
    k: "msg",
    side: "out",
    text: "I’ll help you select the right branch and available slot now ✓",
  },
];

export function HeroWhatsApp({ className }: { className?: string }) {
  const { locale } = useLanguage();
  const events = locale === "ar" ? EVENTS_AR : EVENTS_EN;
  const containerRef = useRef<HTMLDivElement>(null);
  const { start, tick } = useChatTimeline(events, { loop: true, initialTick: 1 });
  const { messages, typing, quick, selectedIndex } = deriveChatState(events, tick);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [start]);

  return (
    <div ref={containerRef} className={className}>
      <WhatsAppFrame>
        {messages.map((m, i) => (
          <MessageBubble key={i} side={m.side} text={m.text} time={m.time} checked />
        ))}
        {typing ? <TypingIndicator /> : null}
        {quick ? <QuickReplies options={quick} selected={selectedIndex} /> : null}
      </WhatsAppFrame>
    </div>
  );
}
