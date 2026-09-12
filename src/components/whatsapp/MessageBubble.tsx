import { CheckCheck } from "lucide-react";

export function MessageBubble({
  side,
  text,
  time,
  checked = false,
  rtl = true,
}: {
  side: "in" | "out";
  text: string;
  time: string;
  checked?: boolean;
  rtl?: boolean;
}) {
  const out = side === "out";
  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className={`max-w-[82%] rounded-xl px-3 py-2 shadow-sm ${
        out ? "ms-auto rounded-tr-sm" : "me-auto rounded-tl-sm"
      }`}
      style={{ backgroundColor: out ? "#d9fdd3" : "#ffffff" }}
    >
      <p
        className={`whitespace-pre-line text-[13px] leading-snug text-ink ${
          rtl ? "font-arabic" : ""
        }`}
      >
        {text}
      </p>
      <div className="mt-0.5 flex items-center justify-end gap-1 text-[10px]" dir="ltr">
        <span style={{ color: "#667785" }}>{time}</span>
        {out ? (
          <CheckCheck
            size={12}
            aria-hidden
            style={{ color: checked ? "#53bdeb" : "#8696a0" }}
          />
        ) : null}
      </div>
    </div>
  );
}
