type LogLevel = "info" | "warn" | "error";

interface LogMeta {
  organizationId?: string;
  userId?: string;
  requestId?: string;
  event?: string;
  resourceId?: string;
  [key: string]: unknown;
}

function sanitizeMeta(meta: LogMeta): LogMeta {
  const sanitized: LogMeta = { ...meta };
  // Never log secrets
  const secretKeys = ["apiKey", "api_key", "secret", "token", "password", "authSecret", "webhookSecret"];
  for (const key of Object.keys(sanitized)) {
    if (secretKeys.some((s) => key.toLowerCase().includes(s.toLowerCase()))) {
      sanitized[key] = "***";
    }
  }
  return sanitized;
}

function log(level: LogLevel, message: string, meta: LogMeta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...sanitizeMeta(meta),
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  info: (message: string, meta?: LogMeta) => log("info", message, meta),
  warn: (message: string, meta?: LogMeta) => log("warn", message, meta),
  error: (message: string, meta?: LogMeta) => log("error", message, meta),
};

export function generateRequestId(): string {
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
