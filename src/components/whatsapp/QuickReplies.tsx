"use client";

export function QuickReplies({
  options,
  selected,
  onSelect,
}: {
  options: string[];
  selected: number | null;
  onSelect?: (index: number) => void;
}) {
  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {options.map((option, i) => (
        <button
          key={option}
          type="button"
          dir="rtl"
          onClick={() => onSelect?.(i)}
          disabled={selected !== null}
          className={`rounded-full border px-3 py-1.5 font-arabic text-xs font-semibold transition-colors duration-200 disabled:cursor-default ${
            selected === i
              ? "border-transparent bg-success text-white"
              : "border-[#128c7e]/30 bg-white text-[#128c7e] hover:bg-[#128c7e]/10"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function ConfirmationBanner({ text }: { text: string }) {
  return (
    <p className="mx-auto w-fit rounded-full border border-success/30 bg-success/10 px-4 py-1.5 text-xs font-semibold text-success" dir="ltr">
      {text}
    </p>
  );
}
