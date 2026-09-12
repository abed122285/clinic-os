"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      aria-label={title}
      className="m-auto w-[calc(100vw-2.5rem)] rounded-md border border-line bg-surface p-0 text-start shadow-lift backdrop:bg-navy/40 backdrop:backdrop-blur-[2px]"
    >
      <div className={wide ? "sm:w-[640px]" : "sm:w-[480px]"}>
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-base font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="grid h-9 w-9 place-items-center rounded-sm text-muted transition-colors hover:bg-navy/5 hover:text-ink"
          >
            <X size={17} />
          </button>
        </header>
        <div className="max-h-[70vh] overflow-y-auto p-5">{children}</div>
      </div>
    </dialog>
  );
}

import { useLanguage } from "@/lib/i18n/context";

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel,
  pending = false,
  error,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body: string;
  confirmLabel?: string;
  pending?: boolean;
  error?: string | null;
}) {
  const { t } = useLanguage();
  const resolvedConfirm = confirmLabel || t.common.delete;

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm leading-relaxed text-muted">{body}</p>
      {error ? (
        <p role="alert" className="mt-4 rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          className="inline-flex h-11 items-center justify-center rounded-sm border border-line px-5 text-sm font-semibold text-ink transition-colors hover:bg-background disabled:opacity-60"
        >
          {t.common.cancel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-sm bg-red-600 px-5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-px hover:shadow-lift disabled:pointer-events-none disabled:opacity-60"
        >
          {pending ? (
            <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : null}
          {resolvedConfirm}
        </button>
      </div>
    </Modal>
  );
}
