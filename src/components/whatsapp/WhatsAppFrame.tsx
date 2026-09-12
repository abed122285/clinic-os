"use client";

import type { ReactNode } from "react";
import { Mic, MoreVertical, Paperclip, Phone, Send, Smile, Video } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export function WhatsAppFrame({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { t } = useLanguage();
  const w = t.marketing.whatsapp;

  return (
    <div
      className={`overflow-hidden rounded-md border border-line bg-[#efeae2] shadow-float ${className ?? ""}`}
    >
      <div className="flex items-center gap-2.5 border-b border-black/5 bg-[#f0f2f5] px-3 py-2.5">
        <span
          aria-hidden
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-navy text-[11px] font-bold tracking-wide text-white"
        >
          CO
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-tight text-ink">Clinic OS</p>
          <p className="flex items-center gap-1.5 text-[11px] text-muted">
            <span className="h-2 w-2 rounded-full bg-whatsapp" aria-hidden />
            {w.online}
          </p>
        </div>
        <div className="ms-auto flex items-center gap-4 text-muted">
          <Phone size={17} aria-hidden />
          <Video size={17} aria-hidden />
          <MoreVertical size={17} aria-hidden />
        </div>
      </div>

      <div className="relative flex h-[380px] flex-col justify-end gap-2 overflow-hidden p-3">
        {children}
      </div>

      <div className="flex items-center gap-2 px-3 pb-3 pt-1">
        <div className="flex h-10 flex-1 items-center gap-2 rounded-full bg-white px-4 text-xs text-muted/70">
          <Smile size={16} className="shrink-0 text-muted/50" aria-hidden />
          {w.typeMessage}
          <Paperclip size={16} className="ms-auto shrink-0 text-muted/50" aria-hidden />
        </div>
        <span
          aria-hidden
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-whatsapp text-white shadow-sm"
        >
          <Send size={16} className="-translate-x-px translate-y-px rtl:translate-x-px rtl:rotate-180" />
        </span>
      </div>
    </div>
  );
}

export function MicFallback() {
  return <Mic size={16} />;
}
