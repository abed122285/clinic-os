import { TriggerType } from "@/lib/types";
import { automationRulesRepository } from "@/server/data/repository";
import { executeAutomationRule } from "@/server/automation/engine";
import { logger } from "@/server/lib/logger";

export interface DomainEvent<T = Record<string, unknown>> {
  type: TriggerType;
  organizationId: string;
  branchId?: string | null;
  timestamp: string;
  payload: T;
}

export async function emitDomainEvent<T = Record<string, unknown>>(
  event: DomainEvent<T>
): Promise<void> {
  try {
    const rules = await automationRulesRepository.getActiveByTrigger(
      event.organizationId,
      event.type,
      event.branchId
    );

    for (const rule of rules) {
      try {
        await executeAutomationRule(rule, event as unknown as DomainEvent<Record<string, unknown>>);
      } catch (err: unknown) {
        logger.error("Failed executing automation rule", {
          ruleId: rule.id,
          eventType: event.type,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  } catch (err: unknown) {
    logger.error("Failed emitting domain event", {
      eventType: event.type,
      orgId: event.organizationId,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}
