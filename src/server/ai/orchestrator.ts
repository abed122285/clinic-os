import {
  DEFAULT_TENANT_AI_CONFIG,
  type ConversationMessage,
  type PatientContext,
} from "./types";
import { classifyIntent, matchServiceEntity } from "./classifier";
import { detectLanguage } from "./language";
import { retrieveContext } from "./retrieval";
import { buildPrompt } from "./prompt";
import { assessSafety } from "./safety";
import { validateResponse } from "./validator";
import { getAIProvider } from "./provider-factory";
import {
  appointmentsRepository,
  contactsRepository,
  conversationsRepository,
  servicesRepository,
  tagsRepository,
} from "@/server/data/repository";
import { getOrganization } from "@/server/data/seed";
import {
  getAvailableSlotsForAI,
  createAppointmentForAI,
  cancelAppointmentForAI,
  rescheduleAppointmentForAI,
} from "@/server/appointments/tools";
import { resolveRiyadhDate } from "@/server/appointments/availability";
import { templateFor } from "./templates";
import { evaluateHandoff } from "./handoff";
import { safeFallbackText } from "./fallback";
import { canUseFeature, checkLimit } from "@/server/billing/entitlements";
import type { AIResponse, IntentResult, GroundingSource } from "./types";

const NON_GROUNDING_INTENTS = new Set([
  "greeting",
  "human_handoff",
  "complaint",
  "emergency",
  "medical_question",
  "unknown",
]);

function extractTime(message: string): string | null {
  const m = message.match(/\b(\d{1,2}):(\d{2})\s*(am|pm)?\b/i);
  if (m) {
    let h = parseInt(m[1], 10);
    const min = m[2];
    const ampm = m[3]?.toLowerCase();
    if (ampm === "pm" && h < 12) h += 12;
    if (ampm === "am" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${min}`;
  }
  const m2 = message.match(/\b(\d{1,2})\s*(am|pm)\b/i);
  if (m2) {
    let h = parseInt(m2[1], 10);
    const ampm = m2[2].toLowerCase();
    if (ampm === "pm" && h < 12) h += 12;
    if (ampm === "am" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:00`;
  }
  return null;
}

function extractDate(message: string): string | null {
  if (/tomorrow|غد|بكرة/i.test(message)) return resolveRiyadhDate("tomorrow");
  if (/today|اليوم/i.test(message)) return resolveRiyadhDate("today");
  const iso = message.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (iso) return iso[1];
  const dmy = message.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/);
  if (dmy) {
    const d = dmy[1].padStart(2, "0");
    const m = dmy[2].padStart(2, "0");
    const y = dmy[3];
    return `${y}-${m}-${d}`;
  }
  return null;
}

export async function processPatientMessage(input: {
  organizationId: string;
  message: string;
  conversation?: ConversationMessage[];
  repeatedFailures?: number;
  contactId?: string | null;
  conversationId?: string | null;
}): Promise<AIResponse> {
  const message = input.message.trim().replace(/\s+/g, " ").slice(0, 1000);

  const language = detectLanguage(message);
  let intentResult: IntentResult = classifyIntent(message);

  const safety = assessSafety(message, intentResult.intent);
  if (safety.emergencySignal && intentResult.intent !== "emergency") {
    intentResult = {
      ...intentResult,
      intent: "emergency",
      requiresHuman: true,
      requiresMedicalCaution: true,
    };
  }

  // Entitlement enforcement: Verify AI Receptionist feature and monthly AI message quota
  const featureAllowed = await canUseFeature(input.organizationId, "aiReceptionist");
  const limitCheck = await checkLimit(input.organizationId, "monthlyAiMessages");
  if (!featureAllowed || !limitCheck.allowed) {
    const text = language === "ar"
      ? "أهلاً بك في العيادة. سيقوم أحد موظفي الاستقبال بالتواصل معك ومساعدتك في أقرب وقت."
      : "Welcome to our clinic. A reception team member will be with you shortly to assist you.";
    return {
      text,
      intent: { name: "human_handoff", confidence: 1.0, entities: {} },
      language: language as AIResponse["language"],
      grounding: { grounded: false, sources: [] },
      handoff: {
        required: true,
        reason: !featureAllowed ? "ai_not_entitled" : "monthly_ai_limit_reached",
        priority: safety.emergencySignal ? "urgent" : "normal",
      },
      safety: { medicalCaution: false, emergencySignal: safety.emergencySignal, complaint: false },
      provider: { name: "system", model: null, simulated: true, mode: "template" },
    };
  }

  const activeServices = (await servicesRepository
    .list(input.organizationId))
    .filter((service) => service.status === "active");
  const matchedServiceName = matchServiceEntity(
    message,
    activeServices.map((service) => ({ name: service.name, aliases: service.aliases }))
  );
  if (matchedServiceName) {
    intentResult.entities.serviceName = matchedServiceName;
    if (
      intentResult.intent === "unknown" &&
      /(سعر|price|cost)/i.test(message) === false
    ) {
      intentResult = {
        ...intentResult,
        intent: "service_information",
        confidence: Math.max(intentResult.confidence, 0.6),
      };
    }
  }

  // Observability: Request received & classified
  console.log(
    JSON.stringify({
      event: "ai_request_received",
      orgId: input.organizationId,
      language,
      intent: intentResult.intent,
      confidence: intentResult.confidence,
      hasContact: Boolean(input.contactId),
      ts: new Date().toISOString(),
    })
  );

  // Appointment flows — handle before generic provider to ensure real data grounding
  const appointmentResponse = await handleAppointmentIntents({
    organizationId: input.organizationId,
    message,
    language,
    intentResult,
    contactId: input.contactId ?? null,
    conversationId: input.conversationId ?? null,
  });
  if (appointmentResponse) return appointmentResponse;

  // Resolve minimum safe patient context (no sensitive/internal notes)
  let patientContext: PatientContext | undefined = undefined;
  if (input.contactId) {
    const contact = await contactsRepository.get(input.organizationId, input.contactId);
    if (contact) {
      const contactAppts = await appointmentsRepository.listByContact(input.organizationId, input.contactId);
      const contactTags = await tagsRepository.listForContact(input.organizationId, input.contactId);
      patientContext = {
        isReturningPatient: contactAppts.length > 0,
        displayName: contact.displayName || undefined,
        tags: contactTags.map((t) => t.name),
      };
    }
  }

  const retrieved = await retrieveContext(input.organizationId, message, intentResult.intent);
  const organization = await getOrganization(input.organizationId);
  const prompt = buildPrompt({
    organizationName: organization?.name ?? "Clinic",
    tenant: DEFAULT_TENANT_AI_CONFIG,
    retrieved,
    patientContext,
  });

  const conversation: ConversationMessage[] = (input.conversation ?? [])
    .slice(-10)
    .map((entry) => ({
      role: entry.role,
      content: String(entry.content).slice(0, 2000),
      timestamp: entry.timestamp,
    }));

  const provider = getAIProvider();
  const result = await provider.generate({
    systemInstructions: prompt.systemInstructions,
    dataBlock: prompt.dataBlock,
    tenantConfig: DEFAULT_TENANT_AI_CONFIG,
    patientMessage: message,
    language,
    intent: intentResult,
    retrieved,
    conversation,
    safetyConstraints: prompt.safetyConstraints,
  });

  // If the provider errored (e.g. Gemini unavailable), fall back to the
  // grounded template (same path the unconfigured provider uses) and log the
  // failure. Never claim AI success when the LLM was unavailable.
  const providerFailed = result.finishReason === "error" || !result.text;
  if (providerFailed) {
    console.log(
      JSON.stringify({
        event: "ai_provider_failed",
        provider: result.provider,
        reason: (result.metadata as { reason?: string } | undefined)?.reason ?? result.finishReason,
        orgId: input.organizationId,
        intent: intentResult.intent,
        ts: new Date().toISOString(),
      })
    );
    const templateText = templateFor({
      intent: intentResult.intent,
      language,
      tenant: DEFAULT_TENANT_AI_CONFIG,
      retrieved,
    });
    const v = validateResponse(templateText, intentResult.intent, retrieved);
    if (v.ok) {
      return buildResponse({
        text: templateText,
        intentResult,
        language,
        retrieved,
        totalSources: retrieved.knowledge.length + retrieved.faqs.length + retrieved.services.length + retrieved.departments.length,
        provider: { name: result.provider, model: result.model, simulated: false, finishReason: "template" },
        grounded: v.ok && !NON_GROUNDING_INTENTS.has(intentResult.intent),
      });
    }
  }

  const validation = validateResponse(result.text, intentResult.intent, retrieved);
  let text = result.text;
  let validationFailed = false;
  if (!validation.ok) {
    validationFailed = true;
    console.log(
      JSON.stringify({
        event: "ai_response_rejected",
        reason: validation.reason,
        orgId: input.organizationId,
        intent: intentResult.intent,
        ts: new Date().toISOString(),
      })
    );
    text = safeFallbackText(language);
  }

  const totalSources =
    retrieved.knowledge.length +
    retrieved.faqs.length +
    retrieved.services.length +
    retrieved.departments.length;

  const grounded =
    totalSources > 0 &&
    !validationFailed &&
    !NON_GROUNDING_INTENTS.has(intentResult.intent);

  return buildResponse({ text, intentResult, language, retrieved, totalSources, provider: { name: result.provider, model: result.model, simulated: result.simulated, finishReason: result.finishReason }, grounded });
}

function buildResponse(params: {
  text: string;
  intentResult: IntentResult;
  language: string;
  retrieved: { knowledge: { id: string; title: string }[]; faqs: { id: string; question: string }[]; services: { id: string; name: string }[]; departments: { id: string; name: string }[] };
  totalSources: number;
  provider: { name: string; model: string | null; simulated: boolean; finishReason: "stop" | "template" | "error"; mode?: "template" | "live" };
  grounded: boolean;
}): AIResponse {
  const sources: GroundingSource[] = [
    ...params.retrieved.services.map((item) => ({ type: "service" as const, id: item.id, title: item.name })),
    ...params.retrieved.knowledge.map((item) => ({ type: "knowledge" as const, id: item.id, title: item.title })),
    ...params.retrieved.faqs.map((item) => ({ type: "faq" as const, id: item.id, title: item.question })),
    ...params.retrieved.departments.map((item) => ({ type: "department" as const, id: item.id, title: item.name })),
  ].slice(0, 6);
  const handoff = evaluateHandoff({
    intentResult: params.intentResult,
    safety: { medicalCaution: false, emergencySignal: false, complaint: false },
    grounded: params.grounded,
    hasRetrievedSources: params.totalSources > 0,
    validationFailed: false,
    handoffEnabled: DEFAULT_TENANT_AI_CONFIG.handoffEnabled,
    repeatedFailures: 0,
  });
  return {
    text: params.text,
    intent: {
      name: params.intentResult.intent,
      confidence: params.intentResult.confidence,
      entities: params.intentResult.entities,
    },
    language: params.language as AIResponse["language"],
    grounding: { grounded: params.grounded, sources },
    handoff,
    safety: { medicalCaution: false, emergencySignal: false, complaint: false },
    provider: {
      name: params.provider.name,
      model: params.provider.model,
      simulated: params.provider.simulated,
      mode: params.provider.finishReason === "template" ? "template" : "live",
    },
  };
}

async function handleAppointmentIntents(params: {
  organizationId: string;
  message: string;
  language: string;
  intentResult: IntentResult;
  contactId: string | null;
  conversationId: string | null;
}): Promise<AIResponse | null> {
  const { organizationId, message, language, intentResult, contactId, conversationId } = params;
  const lang: "ar" | "fr" | "en" = language === "ar" ? "ar" : language === "fr" ? "fr" : "en";

  // Retrieve conversation pending state if available
  let pending: { serviceId: string | null; serviceName: string | null; date: string | null; offeredSlots: string[] } | null = null;
  if (conversationId) {
    const conv = await conversationsRepository.get(organizationId, conversationId);
    if (conv?.pendingBooking) {
      pending = {
        serviceId: conv.pendingBooking.serviceId ?? null,
        serviceName: conv.pendingBooking.serviceName ?? null,
        date: conv.pendingBooking.date ?? null,
        offeredSlots: conv.pendingBooking.offeredSlots ?? [],
      };
    }
  }

  const time = extractTime(message);
  const dateFromMessage = extractDate(message);

  // If pending booking exists and message contains a time that matches offered slots, treat as slot selection
  if (pending && pending.serviceName && pending.date && time && pending.offeredSlots.includes(time)) {
    if (!contactId) {
      const text =
        lang === "ar"
          ? "أحتاج إلى تأكيد هويتك لإتمام الحجز. يرجى مشاركة رقمك."
          : lang === "fr"
          ? "J'ai besoin de confirmer votre identité pour finaliser la réservation."
          : "I need to confirm your identity to complete the booking.";
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    const result = await createAppointmentForAI({
      organizationId,
      contactId,
      conversationId,
      serviceName: pending.serviceName,
      date: pending.date,
      startTime: time,
      source: "whatsapp",
    });
    if (result.ok) {
      // Clear pending
      if (conversationId) {
        await conversationsRepository.setPendingBooking(organizationId, conversationId, null);
      }
      const orgName = (await getOrganization(organizationId))?.name ?? "Clinic";
      const text =
        lang === "ar"
          ? `تم تأكيد موعدك بنجاح! ✅\nالعيادة: ${orgName}\nالخدمة: ${result.appointment.serviceName}\nالتاريخ: ${result.appointment.date}\nالوقت: ${result.appointment.startTime} - ${result.appointment.endTime}\nالمرجع: ${result.appointment.reference}\nنتطلع لرؤيتك!`
          : lang === "fr"
          ? `Votre rendez-vous est confirmé ! ✅\nClinique : ${orgName}\nSoin : ${result.appointment.serviceName}\nDate : ${result.appointment.date}\nHeure : ${result.appointment.startTime} - ${result.appointment.endTime}\nRéférence : ${result.appointment.reference}\nAu plaisir de vous accueillir !`
          : `Your appointment is confirmed! ✅\nClinic: ${orgName}\nService: ${result.appointment.serviceName}\nDate: ${result.appointment.date}\nTime: ${result.appointment.startTime} - ${result.appointment.endTime}\nReference: ${result.appointment.reference}\nWe look forward to seeing you!`;
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: true,
        sources: [{ type: "service", id: result.appointment.serviceId ?? "", title: result.appointment.serviceName ?? "" }],
        handoff: { required: false, reason: null, priority: "low" },
      });
    } else {
      // Slot no longer available — offer alternatives
      const alt = await getAvailableSlotsForAI(organizationId, pending.serviceName, pending.date);
      if (alt.slots.length > 0) {
        const text =
          lang === "ar"
            ? `عذراً، الموعد ${time} لم يعد متاحاً. المتاح الآن: ${alt.slots.slice(0, 4).join(", ")}. أي وقت يناسبك؟`
            : lang === "fr"
            ? `Désolé, le créneau ${time} n'est plus disponible. Créneaux disponibles : ${alt.slots.slice(0, 4).join(", ")}. Quel horaire vous convient ?`
            : `Sorry, ${time} is no longer available. Available: ${alt.slots.slice(0, 4).join(", ")}. Which works for you?`;
        // Update pending with new slots
        if (conversationId) {
          await conversationsRepository.setPendingBooking(organizationId, conversationId, {
            serviceId: alt.service?.id ?? pending.serviceId,
            serviceName: pending.serviceName,
            date: pending.date,
            offeredSlots: alt.slots,
            requestedAt: new Date().toISOString(),
          });
        }
        return buildAppointmentResponse({
          text,
          intentResult,
          language,
          grounded: false,
          sources: [],
          handoff: { required: false, reason: null, priority: "low" },
        });
      }
      return buildAppointmentResponse({
        text: result.error,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: true, reason: "booking_exception", priority: "normal" },
      });
    }
  }

  // If pending exists and a time is provided but not in offered list, offer alternatives (slot not available)
  if (pending && pending.serviceName && pending.date && time && !pending.offeredSlots.includes(time)) {
    const alt = await getAvailableSlotsForAI(organizationId, pending.serviceName, pending.date);
    if (alt.slots.length > 0) {
      const text =
        lang === "ar"
          ? `عذراً، الموعد ${time} غير متاح. المتاح الآن: ${alt.slots.slice(0, 4).join(", ")}. أي وقت يناسبك؟`
          : lang === "fr"
          ? `Désolé, le créneau ${time} n'est pas disponible. Créneaux disponibles : ${alt.slots.slice(0, 4).join(", ")}. Quel horaire vous convient ?`
          : `Sorry, ${time} is not available. Available: ${alt.slots.slice(0, 4).join(", ")}. Which works for you?`;
      if (conversationId) {
        await conversationsRepository.setPendingBooking(organizationId, conversationId, {
          serviceId: alt.service?.id ?? pending.serviceId,
          serviceName: pending.serviceName,
          date: pending.date,
          offeredSlots: alt.slots,
          requestedAt: new Date().toISOString(),
        });
      }
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
  }

  if (intentResult.intent === "appointment_request" || intentResult.intent === "service_availability") {
    const serviceName = intentResult.entities.serviceName ?? pending?.serviceName ?? null;
    if (!serviceName) {
      const services = (await servicesRepository.list(organizationId)).filter((s) => s.status === "active" && s.bookingEnabled);
      const list = services.slice(0, 4).map((s) => `• ${s.name}`).join("\n");
      const text =
        lang === "ar"
          ? `ما الخدمة التي ترغب في حجزها؟ الخدمات المتاحة:\n${list}\nأخبرني بالخدمة المطلوبة.`
          : lang === "fr"
          ? `Quel soin souhaitez-vous réserver ? Soins disponibles :\n${list}\nVeuillez m'indiquer le service souhaité.`
          : `Which service would you like to book? Available:\n${list}\nPlease tell me the service.`;
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }

    const date = dateFromMessage ?? pending?.date ?? null;
    const available = await getAvailableSlotsForAI(organizationId, serviceName, date);
    if (available.closed) {
      const text =
        lang === "ar"
          ? "العيادة مغلقة في هذا التاريخ. هل ترغب في اختيار تاريخ آخر؟"
          : lang === "fr"
          ? "La clinique est fermée à cette date. Souhaitez-vous choisir une autre date ?"
          : "Clinic is closed on this date. Would you like another date?";
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    if (available.slots.length === 0) {
      const text = available.reason
        ? (lang === "ar"
            ? `${available.reason} هل ترغب في تجربة تاريخ آخر؟`
            : lang === "fr"
            ? `${available.reason} Souhaitez-vous essayer une autre date ?`
            : `${available.reason} Would you like to try another date?`)
        : fallbackNoSlots(lang);
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: true, reason: "booking_exception", priority: "normal" },
      });
    }

    // Present slots and store pending
    const dateStr = available.date ?? date ?? "tomorrow";
    const slotsText = available.slots.slice(0, 4).join(", ");
    const text =
      lang === "ar"
        ? `توفر المواعيد لـ ${serviceName} في ${dateStr}: ${slotsText}. أي وقت يناسبك؟`
        : lang === "fr"
        ? `Créneaux disponibles pour ${serviceName} le ${dateStr} : ${slotsText}. Quel horaire vous convient ?`
        : `Available slots for ${serviceName} on ${dateStr}: ${slotsText}. Which works for you?`;

    if (conversationId && available.service) {
      await conversationsRepository.setPendingBooking(organizationId, conversationId, {
        serviceId: available.service.id,
        serviceName,
        date: available.date,
        offeredSlots: available.slots,
        requestedAt: new Date().toISOString(),
      });
    }

    const sources = available.service ? [{ type: "service" as const, id: available.service.id, title: available.service.name }] : [];
    return buildAppointmentResponse({
      text,
      intentResult,
      language,
      grounded: true,
      sources,
      handoff: { required: false, reason: null, priority: "low" },
    });
  }

  if (intentResult.intent === "appointment_cancel") {
    if (!contactId) {
      const text =
        lang === "ar"
          ? "لإلغاء الموعد أحتاج إلى تأكيد هويتك."
          : lang === "fr"
          ? "Pour annuler le rendez-vous, j'ai besoin de confirmer votre identité."
          : "I need to confirm your identity to cancel.";
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    const appointments = (await appointmentsRepository.listByContact(organizationId, contactId)).filter((a) => a.status === "REQUESTED" || a.status === "CONFIRMED");
    if (appointments.length === 0) {
      const text =
        lang === "ar"
          ? "لا يوجد لديك مواعيد قابلة للإلغاء."
          : lang === "fr"
          ? "Vous n'avez aucun rendez-vous à annuler."
          : "You have no appointments to cancel.";
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    const toCancel = appointments.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    const result = await cancelAppointmentForAI(organizationId, toCancel.id, contactId);
    if (result.ok) {
      const text =
        lang === "ar"
          ? `تم إلغاء موعدك في ${toCancel.date} الساعة ${toCancel.startTime} بنجاح. المرجع: ${toCancel.reference}`
          : lang === "fr"
          ? `Votre rendez-vous du ${toCancel.date} à ${toCancel.startTime} a bien été annulé. Réf : ${toCancel.reference}`
          : `Your appointment on ${toCancel.date} at ${toCancel.startTime} has been cancelled. Ref: ${toCancel.reference}`;
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: true,
        sources: [{ type: "service" as const, id: toCancel.serviceId ?? "", title: toCancel.serviceName ?? "" }],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    return buildAppointmentResponse({
      text: result.error,
      intentResult,
      language,
      grounded: false,
      sources: [],
      handoff: { required: true, reason: "booking_exception", priority: "normal" },
    });
  }

  if (intentResult.intent === "appointment_status") {
    if (!contactId) {
      const text =
        lang === "ar"
          ? "لاستعراض مواعيدك أحتاج إلى تأكيد هويتك."
          : lang === "fr"
          ? "Pour consulter vos rendez-vous, j'ai besoin de vérifier votre identité."
          : "I need to confirm your identity to show appointments.";
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    const appointments = (await appointmentsRepository.listByContact(organizationId, contactId)).filter((a) => a.status !== "CANCELLED").slice(0, 5);
    if (appointments.length === 0) {
      const text =
        lang === "ar"
          ? "لا يوجد لديك مواعيد قادمة."
          : lang === "fr"
          ? "Vous n'avez aucun rendez-vous à venir."
          : "You have no upcoming appointments.";
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    const list = appointments.map((a) => `${a.date} ${a.startTime} - ${a.serviceName} (${a.status}) [${a.reference}]`).join("\n");
    const text =
      lang === "ar"
        ? `مواعيدك القادمة:\n${list}`
        : lang === "fr"
        ? `Vos rendez-vous à venir :\n${list}`
        : `Your upcoming appointments:\n${list}`;
    return buildAppointmentResponse({
      text,
      intentResult,
      language,
      grounded: true,
      sources: appointments.map((a) => ({ type: "service" as const, id: a.serviceId ?? "", title: a.serviceName ?? "" })),
      handoff: { required: false, reason: null, priority: "low" },
    });
  }

  if (intentResult.intent === "appointment_reschedule") {
    if (!contactId) {
      const text =
        lang === "ar"
          ? "لتعديل الموعد أحتاج إلى تأكيد هويتك."
          : lang === "fr"
          ? "Pour reporter votre rendez-vous, j'ai besoin de confirmer votre identité."
          : "I need to confirm your identity to reschedule.";
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    const newDate = dateFromMessage;
    const newTime = time;
    if (!newDate || !newTime) {
      const text =
        lang === "ar"
          ? "أخبرني بالتاريخ والوقت الجديد المطلوب."
          : lang === "fr"
          ? "Veuillez m'indiquer la nouvelle date et l'heure souhaitées."
          : "Please tell me the new date and time you prefer.";
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    const appointments = (await appointmentsRepository.listByContact(organizationId, contactId)).filter((a) => a.status === "REQUESTED" || a.status === "CONFIRMED");
    if (appointments.length === 0) {
      const text =
        lang === "ar"
          ? "لا يوجد لديك مواعيد لإعادة جدولتها."
          : lang === "fr"
          ? "Vous n'avez aucun rendez-vous à reporter."
          : "You have no appointments to reschedule.";
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: false,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    const target = appointments.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    const result = await rescheduleAppointmentForAI({ organizationId, appointmentId: target.id, contactId, newDate, newTime });
    if (result.ok) {
      const text =
        lang === "ar"
          ? `تم تعديل موعدك إلى ${result.appointment.date} الساعة ${result.appointment.startTime}. المرجع: ${result.appointment.reference}`
          : lang === "fr"
          ? `Votre rendez-vous a bien été déplacé au ${result.appointment.date} à ${result.appointment.startTime}. Réf : ${result.appointment.reference}`
          : `Your appointment has been rescheduled to ${result.appointment.date} at ${result.appointment.startTime}. Ref: ${result.appointment.reference}`;
      return buildAppointmentResponse({
        text,
        intentResult,
        language,
        grounded: true,
        sources: [],
        handoff: { required: false, reason: null, priority: "low" },
      });
    }
    return buildAppointmentResponse({
      text: result.error,
      intentResult,
      language,
      grounded: false,
      sources: [],
      handoff: { required: true, reason: "booking_exception", priority: "normal" },
    });
  }

  return null;
}

function buildAppointmentResponse(params: {
  text: string;
  intentResult: IntentResult;
  language: string;
  grounded: boolean;
  sources: { type: "service" | "knowledge" | "faq" | "department"; id: string; title: string }[];
  handoff: { required: boolean; reason: string | null; priority: "low" | "normal" | "high" | "urgent" };
}): AIResponse {
  return {
    text: params.text,
    intent: {
      name: params.intentResult.intent,
      confidence: params.intentResult.confidence,
      entities: params.intentResult.entities,
    },
    language: params.language as AIResponse["language"],
    grounding: { grounded: params.grounded, sources: params.sources },
    handoff: {
      required: params.handoff.required,
      reason: params.handoff.reason as AIResponse["handoff"]["reason"],
      priority: params.handoff.priority,
    },
    safety: { medicalCaution: false, emergencySignal: false, complaint: false },
    provider: { name: "clinic-appointments", model: null, simulated: true, mode: "template" },
  };
}

function fallbackNoSlots(lang: "ar" | "fr" | "en"): string {
  if (lang === "ar") return "لا توجد مواعيد متاحة لهذا التاريخ.";
  if (lang === "fr") return "Aucun créneau n'est disponible pour cette date.";
  return "No slots available for this date.";
}
