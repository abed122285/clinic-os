export interface NotificationDispatchParams {
  organizationId: string;
  branchId?: string | null;
  contactId?: string | null;
  appointmentId?: string | null;
  conversationId?: string | null;
  recipient: string;
  content: string;
  metadata?: Record<string, unknown>;
}

export interface NotificationDispatchResult {
  ok: boolean;
  providerMessageId?: string | null;
  error?: string | null;
}

export interface NotificationProvider {
  send(params: NotificationDispatchParams): Promise<NotificationDispatchResult>;
}
