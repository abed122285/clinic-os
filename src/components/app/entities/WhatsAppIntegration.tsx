"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Dialog";
import {
  MessageCircle,
  QrCode,
  RefreshCw,
  Power,
  RotateCcw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Building2,
  ExternalLink,
  Smartphone,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export interface WhatsAppInstanceView {
  id: string;
  instanceName: string;
  phoneNumber: string;
  status: string;
  aiEnabled: boolean;
  lastSyncAt?: string | null;
  lastConnectedAt?: string | null;
  lastDisconnectedAt?: string | null;
  errorState?: string | null;
  lastError?: string | null;
  branchId?: string | null;
  connectionMetadata?: Record<string, unknown> | null;
}

export interface BranchView {
  id: string;
  name: string;
}

export interface WhatsAppIntegrationProps {
  providerName: string;
  configured: boolean;
  instances: WhatsAppInstanceView[];
  canManage: boolean;
  branches?: BranchView[];
}

function maskPhone(phone: string, isRtl: boolean): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits || digits.length <= 3) return isRtl ? "غير محدد" : "Not set";
  return `••••••${digits.slice(-4)}`;
}

function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length >= 10) {
    return `+${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return phone;
}

function ConnectionBadge({ status, configured, isRtl }: { status: string; configured: boolean; isRtl: boolean }) {
  if (!configured) return <Badge>{isRtl ? "غير مهيأ" : "Not configured"}</Badge>;
  const lower = status.toLowerCase();
  if (lower === "connected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
        {isRtl ? "متصل" : "Connected"}
      </span>
    );
  }
  if (lower === "connecting") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-ping" />
        {isRtl ? "جارٍ الاتصال..." : "Connecting"}
      </span>
    );
  }
  if (lower === "error") return <Badge tone="navy">{isRtl ? "خطأ" : "Error"}</Badge>;
  if (lower === "logged_out") return <Badge tone="navy">{isRtl ? "تم تسجيل الخروج" : "Logged out"}</Badge>;
  if (lower === "created") return <Badge>{isRtl ? "تم الإنشاء" : "Created"}</Badge>;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-0.5 text-xs font-medium text-gray-600 border border-gray-200">
      <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
      {isRtl ? "غير متصل" : "Disconnected"}
    </span>
  );
}

function formatTime(value?: string | null, isRtl = false): string {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString(isRtl ? "ar-SA" : "en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
}

function AiToggle({
  instanceId,
  enabled,
  canManage,
  isRtl,
}: {
  instanceId: string;
  enabled: boolean;
  canManage: boolean;
  isRtl: boolean;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  if (!canManage) {
    return (
      <Badge tone={enabled ? "success" : "default"}>
        {enabled ? (isRtl ? "مفعل" : "Enabled") : (isRtl ? "معطل" : "Disabled")}
      </Badge>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={enabled}
      disabled={pending}
      title={enabled ? (isRtl ? "تعطيل موظف الاستقبال الآلي" : "Disable AI Receptionist") : (isRtl ? "تفعيل موظف الاستقبال الآلي" : "Enable AI Receptionist")}
      onClick={async () => {
        setPending(true);
        try {
          await fetch(`/api/integrations/whatsapp/${instanceId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ aiEnabled: !enabled }),
          });
          router.refresh();
        } finally {
          setPending(false);
        }
      }}
      className={`inline-flex h-6 w-11 items-center rounded-full border transition-colors disabled:opacity-50 ${
        enabled ? "border-success bg-success/20" : "border-line bg-background"
      }`}
    >
      <span
        aria-hidden
        className={`mx-0.5 h-4 w-4 rounded-full shadow-sm transition-transform ${
          enabled ? (isRtl ? "-translate-x-5 bg-success" : "translate-x-5 bg-success") : "translate-x-0 bg-muted/50"
        }`}
      />
    </button>
  );
}

export function WhatsAppIntegration({
  providerName,
  configured,
  instances,
  canManage,
  branches = [],
}: WhatsAppIntegrationProps) {
  const router = useRouter();
  const { t, isRtl } = useLanguage();

  // Onboarding modal states
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<"channel" | "qr" | "success">("channel");
  const [channelName, setChannelName] = useState("");
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [wizardError, setWizardError] = useState<string | null>(null);
  const [isPlanLimit, setIsPlanLimit] = useState(false);

  // Active QR / Connecting session
  const [activeInstance, setActiveInstance] = useState<WhatsAppInstanceView | null>(null);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(60);
  const [isRefreshingQr, setIsRefreshingQr] = useState(false);

  // Lifecycle confirmation modals
  const [disconnectTarget, setDisconnectTarget] = useState<WhatsAppInstanceView | null>(null);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<WhatsAppInstanceView | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Action status / errors
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Polling ref to clear safely
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
  }, []);

  const stopCountdown = useCallback(() => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      stopPolling();
      stopCountdown();
    };
  }, [stopPolling, stopCountdown]);

  // Handle countdown ticking
  useEffect(() => {
    if (wizardStep === "qr" && countdown > 0) {
      countdownIntervalRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            stopPolling();
            stopCountdown();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => stopCountdown();
  }, [wizardStep, countdown, stopCountdown, stopPolling]);

  // Poll instance status every 3s while on QR step
  const checkStatus = useCallback(async (instanceId: string) => {
    try {
      const res = await fetch(`/api/integrations/whatsapp/${instanceId}?checkLive=true`);
      if (!res.ok) return;
      const data = (await res.json()) as { instance?: WhatsAppInstanceView };
      if (data.instance && data.instance.status === "connected") {
        stopPolling();
        stopCountdown();
        setActiveInstance(data.instance);
        setWizardStep("success");
      }
    } catch {
      // transient polling error, ignore and retry on next tick
    }
  }, [stopPolling, stopCountdown]);

  useEffect(() => {
    if (wizardStep === "qr" && activeInstance && countdown > 0) {
      const immediateTimer = setTimeout(() => {
        checkStatus(activeInstance.id);
      }, 0);

      pollIntervalRef.current = setInterval(() => {
        checkStatus(activeInstance.id);
      }, 3000);

      return () => {
        clearTimeout(immediateTimer);
        stopPolling();
      };
    }
    return () => stopPolling();
  }, [wizardStep, activeInstance, countdown, checkStatus, stopPolling]);

  // Open Add WhatsApp flow
  function handleOpenAdd() {
    setChannelName("");
    setSelectedBranchId("");
    setWizardError(null);
    setIsPlanLimit(false);
    setActiveInstance(null);
    setQrCode(null);
    setWizardStep("channel");
    setWizardOpen(true);
  }

  // Close wizard safely
  function handleCloseWizard() {
    stopPolling();
    stopCountdown();
    setWizardOpen(false);
    if (wizardStep === "success") {
      router.refresh();
    }
  }

  // Step 1: Submit channel creation and auto-request QR
  async function handleChannelSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!channelName.trim()) return;

    setIsSubmitting(true);
    setWizardError(null);
    setIsPlanLimit(false);

    try {
      const res = await fetch("/api/integrations/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channelName: channelName.trim(),
          branchId: selectedBranchId || undefined,
          autoConnect: true,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errorMsg = data.error ?? (isRtl ? "فشل إنشاء قناة واتساب." : "Failed to create WhatsApp channel.");
        setWizardError(errorMsg);
        if (res.status === 403 && (errorMsg.includes("limit") || errorMsg.includes("Plan"))) {
          setIsPlanLimit(true);
        }
        return;
      }

      const instance = data.instance as WhatsAppInstanceView;
      setActiveInstance(instance);
      setQrCode(data.qrcode ?? null);
      setCountdown(60);
      setWizardStep("qr");
    } catch {
      setWizardError(isRtl ? "حدث خطأ غير متوقع أثناء الإنشاء." : "An unexpected error occurred during creation.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // Refresh QR code for active instance
  async function handleRefreshQr() {
    if (!activeInstance) return;
    setIsRefreshingQr(true);
    setWizardError(null);
    try {
      const res = await fetch(`/api/integrations/whatsapp/${activeInstance.id}/connect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setWizardError(data.error ?? (isRtl ? "فشل تحديث رمز QR." : "Failed to refresh QR code."));
        return;
      }
      setQrCode(data.qrcode ?? null);
      setCountdown(60);
    } catch {
      setWizardError(isRtl ? "فشل تحديث رمز QR." : "Failed to refresh QR code.");
    } finally {
      setIsRefreshingQr(false);
    }
  }

  // Reconnect an existing instance
  async function handleReconnect(instance: WhatsAppInstanceView) {
    setActiveInstance(instance);
    setChannelName(
      (instance.connectionMetadata?.channelName as string) || instance.instanceName
    );
    setSelectedBranchId(instance.branchId || "");
    setWizardError(null);
    setIsPlanLimit(false);
    setQrCode(null);
    setCountdown(60);
    setWizardStep("qr");
    setWizardOpen(true);
    setIsRefreshingQr(true);

    try {
      const res = await fetch(`/api/integrations/whatsapp/${instance.id}/connect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.qrcode) {
        setQrCode(data.qrcode);
      } else {
        setWizardError(data.error ?? (isRtl ? "فشل جلب رمز QR للاتصال." : "Failed to retrieve connection QR code."));
      }
    } catch {
      setWizardError(isRtl ? "فشل جلب رمز QR للاتصال." : "Failed to retrieve connection QR code.");
    } finally {
      setIsRefreshingQr(false);
    }
  }

  // Lifecycle actions: Refresh or Restart
  async function handleAction(instanceId: string, action: "restart" | "refresh") {
    setActionError(null);
    setPendingAction(`${instanceId}:${action}`);
    try {
      const res = await fetch(`/api/integrations/whatsapp/${instanceId}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(data.error ?? (isRtl ? `فشل تنفيذ الإجراء ${action}.` : `Failed to ${action}.`));
        return;
      }
      router.refresh();
    } catch {
      setActionError(isRtl ? `فشل تنفيذ الإجراء ${action}.` : `Failed to ${action}.`);
    } finally {
      setPendingAction(null);
    }
  }

  // Disconnect confirmation action
  async function handleConfirmDisconnect() {
    if (!disconnectTarget) return;
    setIsDisconnecting(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/integrations/whatsapp/${disconnectTarget.id}/disconnect`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(data.error ?? (isRtl ? "فشل فصل اتصال واتساب." : "Failed to disconnect WhatsApp."));
        return;
      }
      setDisconnectTarget(null);
      router.refresh();
    } catch {
      setActionError(isRtl ? "فشل فصل اتصال واتساب." : "Failed to disconnect WhatsApp.");
    } finally {
      setIsDisconnecting(false);
    }
  }

  // Delete confirmation action
  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/integrations/whatsapp/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setActionError(data.error ?? (isRtl ? "فشل حذف القناة." : "Failed to delete instance."));
        return;
      }
      setDeleteTarget(null);
      router.refresh();
    } catch {
      setActionError(isRtl ? "فشل حذف القناة." : "Failed to delete instance.");
    } finally {
      setIsDeleting(false);
    }
  }

  // Helper to resolve branch name
  function getBranchName(branchId?: string | null): string {
    if (!branchId) return t.whatsapp.allBranches;
    const match = branches.find((b) => b.id === branchId);
    return match ? match.name : t.whatsapp.allBranches;
  }

  return (
    <div id="integrations" className="scroll-mt-24">
      {!configured ? (
        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
          <p className="font-semibold">{t.whatsapp.notConfiguredTitle}</p>
          <p className="mt-1">
            {isRtl
              ? "واتساب غير مهيأ حاليًا على الخادم. النسخ المعروضة أدناه توضح نمط المحاكاة والتجربة."
              : "WhatsApp is not configured. Set WHATSAPP_PROVIDER=evolution with EVOLUTION_API_URL and EVOLUTION_API_KEY on the server to enable this integration."}
          </p>
        </div>
      ) : null}

      {/* Header bar with Add WhatsApp CTA */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-ink">{t.whatsapp.title}</h2>
            <span className="font-mono text-[11px] text-muted">({providerName})</span>
          </div>
          <p className="mt-0.5 text-xs text-muted">{t.whatsapp.subtitle}</p>
        </div>
        {canManage ? (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex h-9 items-center gap-2 rounded-md bg-navy px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-navy/90"
          >
            <Plus size={15} aria-hidden /> {t.whatsapp.addWhatsApp}
          </button>
        ) : null}
      </div>

      {actionError ? (
        <div role="alert" className="mb-5 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {actionError}
        </div>
      ) : null}

      {/* Instance Cards List */}
      {instances.length === 0 ? (
        <div className="rounded-lg border border-line bg-background p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-line/50 text-muted">
            <MessageCircle size={24} />
          </div>
          <p className="mt-3 text-sm font-medium text-ink">{t.whatsapp.noInstances}</p>
          {canManage ? (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-navy px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy/90"
            >
              <Plus size={14} /> {t.whatsapp.addWhatsApp}
            </button>
          ) : null}
        </div>
      ) : (
        <ul className="space-y-4">
          {instances.map((instance) => {
            const isPending = pendingAction?.startsWith(instance.id) ?? false;
            const errorText = instance.lastError || instance.errorState;
            const friendlyName =
              (instance.connectionMetadata?.channelName as string) || instance.instanceName;
            const branchName = getBranchName(instance.branchId);

            return (
              <li
                key={instance.id}
                className="rounded-lg border border-line bg-background p-5 transition-shadow hover:shadow-xs"
              >
                {/* Card Header & Status */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                      <MessageCircle size={20} aria-hidden />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-ink">{friendlyName}</h3>
                        <span className="font-mono text-[11px] text-muted bg-surface px-1.5 py-0.5 rounded border border-line">
                          {instance.instanceName}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded bg-line/40 px-2 py-0.5 text-[11px] text-muted">
                          <Building2 size={11} /> {branchName}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                        <span dir="ltr" className="font-medium text-ink">
                          {t.whatsapp.phone}: {maskPhone(instance.phoneNumber, isRtl)}
                        </span>
                        <span>
                          {t.whatsapp.lastSeen}: {formatTime(instance.lastSyncAt, isRtl)}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-4 text-[11px] text-muted">
                        {instance.lastConnectedAt ? (
                          <span dir="ltr">
                            {t.whatsapp.connectedAt}: {formatTime(instance.lastConnectedAt, isRtl)}
                          </span>
                        ) : null}
                        {instance.lastDisconnectedAt ? (
                          <span dir="ltr">
                            {t.whatsapp.disconnectedAt}: {formatTime(instance.lastDisconnectedAt, isRtl)}
                          </span>
                        ) : null}
                      </div>

                      {errorText ? (
                        <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-red-50 px-2.5 py-1 text-xs text-red-700 border border-red-200">
                          <AlertCircle size={13} className="shrink-0" />
                          {errorText}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Badges & Toggles */}
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <ConnectionBadge status={instance.status} configured={configured} isRtl={isRtl} />
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <span>{t.whatsapp.aiReceptionistToggle}:</span>
                      <AiToggle
                        instanceId={instance.id}
                        enabled={instance.aiEnabled}
                        canManage={canManage}
                        isRtl={isRtl}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Actions Bar */}
                {canManage ? (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                    <div className="flex flex-wrap gap-2">
                      {instance.status === "connected" ? (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => setDisconnectTarget(instance)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-background disabled:opacity-50"
                        >
                          <Power size={13} className="text-red-500" aria-hidden /> {t.whatsapp.disconnect}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleReconnect(instance)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-navy px-3 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
                        >
                          <QrCode size={13} aria-hidden /> {t.whatsapp.reconnect}
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleAction(instance.id, "refresh")}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-background disabled:opacity-50"
                      >
                        <RefreshCw size={13} className={isPending ? "animate-spin" : ""} aria-hidden />{" "}
                        {t.whatsapp.actions.refresh}
                      </button>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleAction(instance.id, "restart")}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-background disabled:opacity-50"
                      >
                        <RotateCcw size={13} aria-hidden /> {t.whatsapp.actions.restart}
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setDeleteTarget(instance)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md border border-red-200 bg-red-50/40 px-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      title={t.whatsapp.actions.delete}
                    >
                      <Trash2 size={13} aria-hidden /> {t.whatsapp.actions.delete}
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      {/* ========================================================= */}
      {/* ADD WHATSAPP / QR ONBOARDING WIZARD MODAL                 */}
      {/* ========================================================= */}
      <Modal
        open={wizardOpen}
        onClose={handleCloseWizard}
        title={
          wizardStep === "success"
            ? t.whatsapp.connectedSuccess
            : wizardStep === "qr"
            ? (activeInstance?.connectionMetadata?.channelName as string) || t.whatsapp.connectWhatsApp
            : t.whatsapp.addWhatsApp
        }
      >
        <div>
          {/* STEP 1: CHANNEL CONFIGURATION */}
          {wizardStep === "channel" ? (
            <form onSubmit={handleChannelSubmit} className="space-y-4">
              <p className="text-xs leading-relaxed text-muted">{t.whatsapp.channelNameHelp}</p>

              <div>
                <label htmlFor="channel-name" className="block text-xs font-semibold text-ink">
                  {t.whatsapp.channelNameLabel} <span className="text-red-500">*</span>
                </label>
                <input
                  id="channel-name"
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  placeholder={t.whatsapp.channelNamePlaceholder}
                  required
                  className="mt-1.5 h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted/60 focus:border-navy focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="branch-select" className="block text-xs font-semibold text-ink">
                  {t.whatsapp.branchLabel}
                </label>
                <select
                  id="branch-select"
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink focus:border-navy focus:outline-none"
                >
                  <option value="">{t.whatsapp.allBranches}</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              {wizardError ? (
                <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <p>{wizardError}</p>
                  {isPlanLimit ? (
                    <Link
                      href="/app/settings/billing"
                      className="mt-2 inline-flex items-center gap-1 font-semibold text-navy underline hover:opacity-80"
                    >
                      {t.whatsapp.upgradePlan} <ExternalLink size={12} />
                    </Link>
                  ) : null}
                </div>
              ) : null}

              <div className="mt-6 flex justify-end gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={handleCloseWizard}
                  className="inline-flex h-9 items-center rounded-md border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-background"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !channelName.trim()}
                  className="inline-flex h-9 items-center gap-2 rounded-md bg-navy px-4 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw size={13} className="animate-spin" /> {t.whatsapp.connectWhatsApp}...
                    </>
                  ) : (
                    t.whatsapp.connectWhatsApp
                  )}
                </button>
              </div>
            </form>
          ) : null}

          {/* STEP 2: SCAN QR CODE */}
          {wizardStep === "qr" ? (
            <div className="space-y-4 text-center">
              {/* 3-Step Instructions Banner */}
              <div className="rounded-lg bg-surface p-4 text-start border border-line space-y-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-ink">
                  <Smartphone size={15} className="text-emerald-600 shrink-0" />
                  <span>{t.whatsapp.openOnPhone}</span>
                </div>
                <div className="flex items-center gap-2 font-medium text-muted ps-6">
                  <span>1. {t.whatsapp.goToLinkedDevices}</span>
                </div>
                <div className="flex items-center gap-2 font-medium text-muted ps-6">
                  <span>2. {t.whatsapp.scanBelow}</span>
                </div>
              </div>

              {/* QR Image Frame & Timer Overlay */}
              <div className="relative mx-auto my-2 flex max-w-[280px] items-center justify-center rounded-xl border border-line bg-white p-4 shadow-sm min-h-[280px]">
                {qrCode ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrCode.startsWith("data:") ? qrCode : `data:image/png;base64,${qrCode}`}
                    alt="WhatsApp QR Code"
                    className={`h-60 w-60 object-contain transition-opacity duration-200 ${
                      countdown <= 0 ? "opacity-15 blur-[2px]" : "opacity-100"
                    }`}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-muted">
                    <RefreshCw size={28} className="animate-spin text-navy" />
                    <p className="mt-3 text-xs">{t.whatsapp.qrConnecting}</p>
                  </div>
                )}

                {/* Expiration Overlay */}
                {countdown <= 0 ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center rounded-xl bg-white/80 p-4 backdrop-blur-xs">
                    <Clock size={32} className="text-red-500 mb-2" />
                    <p className="text-sm font-semibold text-ink">{t.whatsapp.qrExpired}</p>
                    <button
                      type="button"
                      disabled={isRefreshingQr}
                      onClick={handleRefreshQr}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-navy px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy/90 disabled:opacity-50"
                    >
                      <RefreshCw size={13} className={isRefreshingQr ? "animate-spin" : ""} />
                      {t.whatsapp.refreshQr}
                    </button>
                  </div>
                ) : null}
              </div>

              {/* Countdown & Status indicators */}
              {countdown > 0 ? (
                <div className="flex flex-col items-center gap-1">
                  <div className="flex items-center gap-2 text-xs font-medium text-ink">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                    <span>{t.whatsapp.waitingForConnection}</span>
                  </div>
                  <p className="text-[11px] text-muted font-mono" dir="ltr">
                    {isRtl ? `ينتهي الرمز خلال ${countdown} ثانية` : `QR code expires in ${countdown}s`}
                  </p>
                </div>
              ) : null}

              {wizardError ? (
                <p role="alert" className="text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
                  {wizardError}
                </p>
              ) : null}

              <div className="mt-6 flex justify-between gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={handleCloseWizard}
                  className="inline-flex h-9 items-center rounded-md border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-background"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="button"
                  disabled={isRefreshingQr}
                  onClick={handleRefreshQr}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-background disabled:opacity-50"
                >
                  <RefreshCw size={13} className={isRefreshingQr ? "animate-spin" : ""} />
                  {t.whatsapp.refreshQr}
                </button>
              </div>
            </div>
          ) : null}

          {/* STEP 3: CONNECTION SUCCESS */}
          {wizardStep === "success" && activeInstance ? (
            <div className="space-y-5 text-center py-2">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 size={32} />
              </div>

              <div>
                <h3 className="text-base font-semibold text-ink">{t.whatsapp.connectedSuccess}</h3>
                <p className="mt-1 text-xs text-muted">
                  {isRtl
                    ? "تم إتمام الربط بنجاح! رقم واتساب متصل الآن وجاهز لاستقبال الرسائل والمواعيد."
                    : "Your WhatsApp channel is now live and synchronized with Clinic OS."}
                </p>
              </div>

              {/* Connected Details Box */}
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-4 text-start space-y-2 text-xs">
                <div className="flex justify-between border-b border-emerald-100 pb-2">
                  <span className="text-muted">{t.whatsapp.channelNameLabel}:</span>
                  <span className="font-semibold text-ink">
                    {(activeInstance.connectionMetadata?.channelName as string) || activeInstance.instanceName}
                  </span>
                </div>
                {activeInstance.phoneNumber ? (
                  <div className="flex justify-between border-b border-emerald-100 pb-2">
                    <span className="text-muted">{t.whatsapp.phone}:</span>
                    <span className="font-semibold text-ink" dir="ltr">
                      {formatPhoneDisplay(activeInstance.phoneNumber)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between border-b border-emerald-100 pb-2">
                  <span className="text-muted">{t.whatsapp.branchLabel}:</span>
                  <span className="font-semibold text-ink">{getBranchName(activeInstance.branchId)}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-muted">{t.whatsapp.connectedAt}:</span>
                  <span className="font-medium text-muted" dir="ltr">
                    {formatTime(activeInstance.lastConnectedAt || new Date().toISOString(), isRtl)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex justify-end border-t border-line pt-4">
                <button
                  type="button"
                  onClick={handleCloseWizard}
                  className="inline-flex h-9 w-full items-center justify-center rounded-md bg-navy px-4 text-xs font-semibold text-white hover:bg-navy/90"
                >
                  {t.whatsapp.done}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </Modal>

      {/* ========================================================= */}
      {/* DISCONNECT CONFIRMATION MODAL                             */}
      {/* ========================================================= */}
      <Modal
        open={!!disconnectTarget}
        onClose={() => setDisconnectTarget(null)}
        title={t.whatsapp.disconnectConfirmTitle}
      >
        {disconnectTarget ? (
          <div>
            <div className="rounded-lg bg-amber-50 p-3.5 border border-amber-200 text-amber-800 text-xs leading-relaxed">
              <p className="font-semibold">
                {t.whatsapp.disconnectConfirmPrompt} (
                {(disconnectTarget.connectionMetadata?.channelName as string) || disconnectTarget.instanceName})
              </p>
              <p className="mt-1.5">{t.whatsapp.disconnectConfirmDesc}</p>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDisconnectTarget(null)}
                disabled={isDisconnecting}
                className="inline-flex h-9 items-center rounded-md border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-background disabled:opacity-50"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDisconnect}
                disabled={isDisconnecting}
                className="inline-flex h-9 items-center rounded-md bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isDisconnecting
                  ? isRtl
                    ? "جارٍ فصل الاتصال..."
                    : "Disconnecting..."
                  : t.whatsapp.disconnect}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      {/* ========================================================= */}
      {/* DELETE CONFIRMATION MODAL                                 */}
      {/* ========================================================= */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={t.whatsapp.deleteConfirmTitle}
      >
        {deleteTarget ? (
          <div>
            <p className="text-sm leading-relaxed text-ink">
              {t.whatsapp.deleteConfirmPrompt}
              <span className="font-semibold block mt-1">
                {(deleteTarget.connectionMetadata?.channelName as string) || deleteTarget.instanceName}
              </span>
            </p>
            <p className="mt-2 text-xs text-muted leading-relaxed">
              {isRtl
                ? "سيؤدي هذا الإجراء إلى إلغاء ربط الرقم بهذه العيادة نهائياً وحذفه من خادم Evolution. لن يتم استقبال رسائل جديدة عبر هذا الرقم."
                : "This will unbind the instance from this clinic and remove it from the Evolution server. Incoming messages to this phone number will no longer be received."}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className="inline-flex h-9 items-center rounded-md border border-line bg-surface px-3 text-xs font-semibold text-ink hover:bg-background disabled:opacity-50"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="inline-flex h-9 items-center rounded-md bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? (isRtl ? "جارٍ الحذف..." : "Deleting...") : t.whatsapp.actions.delete}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
