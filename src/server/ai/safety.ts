import { normalizeText } from "./language";
import type { Intent, SafetyFlags } from "./types";

const EMERGENCY_PATTERNS: RegExp[] = [
  /نزيف شديد|نزيف غزير|دم كثير/,
  /صعوبه في التنفس|ما اقدر اتنفس|اختناق/,
  /فقدان الوعي|اغماء|فقد وعيه/,
  /الم في الصدر|ضغط في الصدر/,
  /حادث خطير|رضح شديد/,
  /انتحار|اذي نفسي|اؤذي نفسي|انهي حياتي/,
  /severe bleeding|heavy bleeding|bleeding (a lot|heavily)|won'?t stop bleeding/,
  /can'?t breathe|difficulty breathing|struggling to breathe/,
  /unconscious|passed out|not waking up/,
  /chest pain|pressure in (my )?chest/,
  /suicid(e|al)|kill myself|end my life|hurt myself|self[- ]harm/,
  /severe trauma|serious accident|major injury/,
  /saignement (grave|abondant|sévère)|hémorragie/,
  /difficulté à respirer|ne peux pas respirer|étouffement/,
  /perte de connaissance|évanouissement|inconscient/,
  /douleur (à la poitrine|thoracique)/,
  /suicide|me blesser|automutilation/,
  /urgence médicale grave/,
];

export function detectEmergencySignal(rawMessage: string): boolean {
  const message = normalizeText(rawMessage);
  return EMERGENCY_PATTERNS.some((pattern) => pattern.test(message));
}

const MEDICAL_INTENTS: Intent[] = ["medical_question", "emergency"];

export function assessSafety(message: string, intent: Intent): SafetyFlags {
  const emergencySignal =
    intent === "emergency" || detectEmergencySignal(message);

  return {
    emergencySignal,
    medicalCaution:
      emergencySignal ||
      MEDICAL_INTENTS.includes(intent) ||
      intent === "unknown" && detectEmergencySignal(message),
    complaint: intent === "complaint",
  };
}
