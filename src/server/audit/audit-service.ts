import { auditLogsRepository, type AuditLogFilters } from "@/server/data/repository";
import type { AuditLogItem, SessionPayload } from "@/lib/types";
import { getTrustedClientIp } from "@/server/auth/security";

const SENSITIVE_KEYS = new Set([
  "password",
  "passwordhash",
  "token",
  "jwt",
  "secret",
  "authsecret",
  "apikey",
  "evolutionapikey",
  "webhooksecret",
  "credential",
  "authorization",
  "cookie",
  "creditcard",
  "ssn",
  "notes", // Patient clinical notes
  "content", // Raw message / note content
]);

export function sanitizeMetadata(data: unknown, depth = 0): unknown {
  if (depth > 6 || data === null || data === undefined) return data;

  if (typeof data === "string") {
    // Check if string resembles a JWT token (e.g. eyJ...) or Bearer header
    if (/^ey[A-Za-z0-9_-]{10,}\.ey[A-Za-z0-9_-]{10,}/.test(data) || /^bearer\s+[A-Za-z0-9._-]+/i.test(data)) {
      return "[REDACTED_TOKEN]";
    }
    // Truncate excessively long strings
    if (data.length > 300) {
      return data.slice(0, 150) + "...[TRUNCATED]";
    }
    return data;
  }

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeMetadata(item, depth + 1));
  }

  if (typeof data === "object") {
    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      const lowerKey = key.toLowerCase().replace(/[^a-z0-9]/g, "");
      const isSensitive =
        SENSITIVE_KEYS.has(lowerKey) ||
        lowerKey.includes("password") ||
        lowerKey.includes("secret") ||
        lowerKey.includes("token") ||
        lowerKey.includes("apikey") ||
        lowerKey.includes("bearer") ||
        lowerKey.includes("auth");

      if (isSensitive) {
        sanitized[key] = "[REDACTED]";
      } else {
        sanitized[key] = sanitizeMetadata(value, depth + 1);
      }
    }
    return sanitized;
  }

  return data;
}

export function extractClientContext(request?: Request): { ipAddress: string | null; userAgent: string | null } {
  if (!request) return { ipAddress: null, userAgent: null };
  const ipAddress = getTrustedClientIp(request);
  const userAgent = request.headers.get("user-agent") || null;
  return { ipAddress, userAgent };
}

export interface RecordAuditEventInput {
  organizationId: string;
  actorUserId?: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function recordAuditEvent(input: RecordAuditEventInput): Promise<AuditLogItem> {
  const sanitized = input.metadata ? (sanitizeMetadata(input.metadata) as Record<string, unknown>) : null;

  return auditLogsRepository.create(input.organizationId, {
    actorUserId: input.actorUserId || null,
    actorName: input.actorName || null,
    actorEmail: input.actorEmail || null,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId || null,
    metadata: sanitized,
    ipAddress: input.ipAddress || null,
    userAgent: input.userAgent ? input.userAgent.slice(0, 255) : null,
  });
}

export async function recordAuditFromSession(
  session: SessionPayload | null | undefined,
  event: {
    organizationId?: string;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown> | null;
  },
  request?: Request
): Promise<AuditLogItem | null> {
  const orgId = session?.org || event.organizationId;
  if (!orgId) return null;

  const { ipAddress, userAgent } = extractClientContext(request);

  return recordAuditEvent({
    organizationId: orgId,
    actorUserId: session?.sub || null,
    actorName: session?.name || null,
    actorEmail: session?.email || null,
    action: event.action,
    entityType: event.entityType,
    entityId: event.entityId || null,
    metadata: event.metadata,
    ipAddress,
    userAgent,
  });
}

export async function getAuditLogs(organizationId: string, filters?: AuditLogFilters) {
  return auditLogsRepository.list(organizationId, filters);
}

export async function getAuditLogFilters(organizationId: string) {
  return auditLogsRepository.getDistinctFilters(organizationId);
}
