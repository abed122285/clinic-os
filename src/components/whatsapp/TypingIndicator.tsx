export function TypingIndicator() {
  return (
    <div
      role="status"
      aria-label="Clinic OS is typing"
      className="flex w-fit items-center gap-1 rounded-xl rounded-tl-sm bg-white px-3 py-2.5 shadow-sm"
    >
      {[0, 1, 2].map((i) => (
        <span key={i} className="typing-dot h-1.5 w-1.5 rounded-full bg-[#8696a0]" />
      ))}
    </div>
  );
}
