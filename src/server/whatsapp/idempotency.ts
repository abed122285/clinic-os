import type { MessageItem } from "@/lib/types";
import { messagesRepository } from "@/server/data/repository";

/**
 * Idempotency for WhatsApp inbound events.
 *
 * Key: organizationId + externalMessageId (unique on Message).
 * Duplicate deliveries are detected BEFORE any AI call or outbound send and
 * answered with a success response so Evolution does not retry endlessly.
 */
export async function isInboundDuplicate(orgId: string, externalMessageId: string): Promise<boolean> {
  return await messagesRepository.existsByExternalId(orgId, externalMessageId);
}

export async function persistInboundIfNew(
  orgId: string,
  data: Omit<MessageItem, "id" | "organizationId" | "createdAt">
): Promise<{ item: MessageItem; created: boolean }> {
  return await messagesRepository.createIfNew(orgId, data);
}
