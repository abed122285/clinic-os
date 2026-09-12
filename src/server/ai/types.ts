import type { ContentStatus, KnowledgeCategory, PriceType } from "@/lib/types";

export const INTENTS = [
  "greeting",
  "clinic_information",
  "service_information",
  "service_price",
  "service_duration",
  "service_availability",
  "appointment_request",
  "appointment_reschedule",
  "appointment_cancel",
  "appointment_status",
  "department_information",
  "location",
  "opening_hours",
  "payment_information",
  "insurance_information",
  "treatment_preparation",
  "treatment_aftercare",
  "general_faq",
  "human_handoff",
  "complaint",
  "medical_question",
  "emergency",
  "unknown",
] as const;

export type Intent = (typeof INTENTS)[number];

export interface IntentEntities {
  serviceName?: string;
  departmentName?: string;
  date?: string;
  time?: string;
  location?: string;
  patientName?: string;
  phone?: string;
  appointmentId?: string;
}

export interface IntentResult {
  intent: Intent;
  confidence: number;
  entities: IntentEntities;
  requiresHuman: boolean;
  requiresMedicalCaution: boolean;
}

export type Language = "ar" | "en" | "fr" | "unknown";

export interface ConversationMessage {
  role: "system" | "user" | "assistant";
  content: string;
  timestamp?: string;
}

export type SourceType = "knowledge" | "faq" | "service" | "department";

export interface RetrievedKnowledge {
  id: string;
  title: string;
  content: string;
  category: KnowledgeCategory;
  score: number;
  reason: string;
}

export interface RetrievedFaq {
  id: string;
  question: string;
  answer: string;
  score: number;
  reason: string;
}

export interface RetrievedService {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  currency: string;
  priceType?: PriceType;
  requiresConsultation?: boolean;
  depositAmount?: number;
  bookingEnabled: boolean;
  score: number;
  reason: string;
}

export interface RetrievedDepartment {
  id: string;
  name: string;
  description: string;
  score: number;
  reason: string;
}

export interface RetrievedContext {
  knowledge: RetrievedKnowledge[];
  faqs: RetrievedFaq[];
  services: RetrievedService[];
  departments: RetrievedDepartment[];
}

export interface GroundingSource {
  type: SourceType;
  id: string;
  title: string;
}

export const HANDOFF_REASONS = [
  "user_requested_human",
  "medical_concern",
  "emergency_signal",
  "unsupported_information",
  "complaint",
  "booking_exception",
  "repeated_failure",
  "sensitive_request",
  "unknown_intent",
  "monthly_ai_limit_reached",
  "ai_not_entitled",
] as const;

export type HandoffReason = (typeof HANDOFF_REASONS)[number];

export type HandoffPriority = "low" | "normal" | "high" | "urgent";

export interface HandoffDecision {
  required: boolean;
  reason: HandoffReason | null;
  priority: HandoffPriority;
}

export interface SafetyFlags {
  medicalCaution: boolean;
  emergencySignal: boolean;
  complaint: boolean;
}

export interface AIResponse {
  text: string;
  intent: {
    name: Intent;
    confidence: number;
    entities: IntentEntities;
  };
  language: Language;
  grounding: {
    grounded: boolean;
    sources: GroundingSource[];
  };
  handoff: HandoffDecision;
  safety: SafetyFlags;
  provider: {
    name: string;
    model: string | null;
    simulated: boolean;
    mode: "template" | "live";
  };
}

export interface PatientContext {
  isReturningPatient: boolean;
  displayName?: string;
  tags?: string[];
}

export interface TenantAIConfig {
  assistantName: string;
  tone: string;
  language: "ar" | "en" | "fr" | "auto";
  welcomeMessage: { ar: string; en: string; fr?: string };
  handoffEnabled: boolean;
  defaultHandoffMessage: { ar: string; en: string; fr?: string };
}

export const DEFAULT_TENANT_AI_CONFIG: TenantAIConfig = {
  assistantName: "Clinic OS Assistant",
  tone: "professional, warm, concise",
  language: "auto",
  welcomeMessage: {
    ar: "مرحبًا بك! 👋 كيف يمكنني مساعدتك اليوم؟",
    en: "Welcome! 👋 How can I help you today?",
    fr: "Bienvenue ! 👋 Comment puis-je vous aider aujourd'hui ?",
  },
  handoffEnabled: true,
  defaultHandoffMessage: {
    ar: "بالتأكيد، سأساعدك في التواصل مع أحد أعضاء فريق العيادة.",
    en: "Of course — I’ll connect you with a member of the clinic team.",
    fr: "Bien sûr, je vous mets en relation avec un membre de l'équipe de la clinique.",
  },
};

export interface AIProviderRequest {
  systemInstructions: string;
  dataBlock: string;
  tenantConfig: TenantAIConfig;
  patientMessage: string;
  language: Language;
  intent: IntentResult;
  retrieved: RetrievedContext;
  conversation: ConversationMessage[];
  safetyConstraints: string[];
  patientContext?: PatientContext;
}

export interface AIProviderResult {
  text: string;
  provider: string;
  model: string | null;
  simulated: boolean;
  finishReason: "stop" | "template" | "error";
  usage?: { promptTokens?: number; completionTokens?: number };
  metadata?: Record<string, string | number | boolean>;
}

export interface AIProvider {
  readonly name: string;
  readonly configured: boolean;
  generate(request: AIProviderRequest): Promise<AIProviderResult>;
}

export interface Statused {
  status: ContentStatus;
}
