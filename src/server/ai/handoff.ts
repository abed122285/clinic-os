import type {
  HandoffDecision,
  HandoffPriority,
  HandoffReason,
  Intent,
  IntentResult,
  SafetyFlags,
} from "./types";

export interface HandoffInput {
  intentResult: IntentResult;
  safety: SafetyFlags;
  grounded: boolean;
  hasRetrievedSources: boolean;
  validationFailed: boolean;
  handoffEnabled: boolean;
  repeatedFailures?: number;
}

const PRIORITY_BY_REASON: Record<HandoffReason, HandoffPriority> = {
  emergency_signal: "urgent",
  medical_concern: "high",
  complaint: "high",
  user_requested_human: "normal",
  unsupported_information: "normal",
  booking_exception: "normal",
  repeated_failure: "normal",
  sensitive_request: "high",
  unknown_intent: "low",
  monthly_ai_limit_reached: "normal",
  ai_not_entitled: "normal",
};

export function evaluateHandoff(input: HandoffInput): HandoffDecision {
  if (!input.handoffEnabled) {
    return { required: false, reason: null, priority: "low" };
  }

  const decide = (reason: HandoffReason): HandoffDecision => ({
    required: true,
    reason,
    priority: PRIORITY_BY_REASON[reason],
  });

  if (input.safety.emergencySignal) return decide("emergency_signal");
  if (input.safety.complaint || input.intentResult.intent === "complaint") {
    return decide("complaint");
  }
  if (input.intentResult.intent === "human_handoff" || input.intentResult.requiresHuman) {
    return decide("user_requested_human");
  }
  if (
    input.safety.medicalCaution ||
    input.intentResult.intent === "medical_question"
  ) {
    return decide("medical_concern");
  }
  if (input.validationFailed || (!input.grounded && needsGrounding(input.intentResult.intent))) {
    return decide("unsupported_information");
  }
  const repeats = input.repeatedFailures ?? 0;
  if (input.intentResult.intent === "unknown") {
    if (repeats >= 1 || input.intentResult.confidence < 0.3) {
      return decide("repeated_failure");
    }
    return { required: false, reason: null, priority: "low" };
  }

  return { required: false, reason: null, priority: "low" };
}

function needsGrounding(intent: Intent): boolean {
  return [
    "clinic_information",
    "service_information",
    "service_price",
    "service_duration",
    "service_availability",
    "department_information",
    "location",
    "opening_hours",
    "payment_information",
    "insurance_information",
    "treatment_preparation",
    "treatment_aftercare",
    "general_faq",
  ].includes(intent);
}
