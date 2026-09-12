"use client";

import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Dialog";
import { MessageBubble } from "@/components/whatsapp/MessageBubble";

export function AiPreviewModal({
  open,
  onClose,
  patientText,
  aiText,
}: {
  open: boolean;
  onClose: () => void;
  patientText: string;
  aiText: string;
}) {
  const time = "12:01";
  return (
    <Modal open={open} onClose={onClose} title="Patient conversation preview" wide>
      <div className="mb-4 flex items-center justify-between gap-3">
        <Badge tone="success">AI response preview</Badge>
        <span className="text-xs text-muted">Template-based — not connected to a real AI provider.</span>
      </div>

      <div className="flex flex-col gap-2 rounded-md bg-[#efeae2] p-4">
        <MessageBubble side="in" text={patientText} time={time} />
        <MessageBubble side="out" text={aiText} time={time} checked />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        When the AI phase ships, Clinic OS will compose answers like this from the approved
        knowledge below — always grounded in your content, with staff handoff when unsure.
      </p>
    </Modal>
  );
}
