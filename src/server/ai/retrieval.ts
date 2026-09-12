import {
  departmentsRepository,
  faqsRepository,
  knowledgeRepository,
  servicesRepository,
} from "@/server/data/repository";
import type {
  RetrievedContext,
  RetrievedDepartment,
  RetrievedFaq,
  RetrievedKnowledge,
  RetrievedService,
} from "./types";
import type { Intent } from "./types";
import { normalizeText } from "./language";

const STOPWORDS = new Set([
  "في","من","على","عن","هل","ما","هذا","هذه","التي","الذي","الى","الى","و","او","ثم","مع",
  "the","a","an","is","are","do","does","you","your","we","our","of","to","for","and","or",
]);

const INTENT_CATEGORY_AFFINITY: Partial<Record<Intent, string[]>> = {
  service_price: ["payments", "services"],
  payment_information: ["payments"],
  insurance_information: ["insurance"],
  opening_hours: ["clinic-information"],
  clinic_information: ["clinic-information", "general"],
  location: ["clinic-information"],
  treatment_preparation: ["general", "services", "appointments"],
  treatment_aftercare: ["general", "services"],
  appointment_request: ["appointments"],
  appointment_status: ["appointments"],
  appointment_reschedule: ["appointments"],
  appointment_cancel: ["appointments"],
};

function tokenize(message: string): string[] {
  return normalizeText(message)
    .split(/[^a-z0-9\u0600-\u06FF]+/)
    .filter((token) => token.length >= 2 && !STOPWORDS.has(token));
}

function scoreItem(
  messageNorm: string,
  tokens: string[],
  searchableNorm: string,
  category: string | null,
  intent: Intent,
  nameNorm?: string
): { score: number; reason: string } {
  let score = 0;
  let reason = "";

  if (nameNorm && nameNorm.length >= 3 && messageNorm.includes(nameNorm)) {
    score += 3;
    reason = "exact-name-match";
  }

  const overlaps = tokens.filter((token) => searchableNorm.includes(token));
  if (overlaps.length > 0) {
    score += Math.min(overlaps.length, 3);
    reason = reason ? reason : `keyword-match(${overlaps.length})`;
  }

  const affinity = INTENT_CATEGORY_AFFINITY[intent];
  if (category && affinity?.includes(category)) {
    score += 1;
    if (!reason) reason = "intent-category-match";
  }

  return { score, reason };
}

export async function retrieveContext(
  organizationId: string,
  rawMessage: string,
  intent: Intent
): Promise<RetrievedContext> {
  const messageNorm = normalizeText(rawMessage);
  const tokens = tokenize(rawMessage);

  const wantsServiceList =
    intent === "service_information" &&
    /خدمات|خدمتكم|service/.test(messageNorm);
  const wantsDepartmentList =
    intent === "department_information" && /اقسام|قسم|department/.test(messageNorm);

  const knowledge: RetrievedKnowledge[] = (await knowledgeRepository
      .list(organizationId))
    .filter((item) => item.status === "active")
    .map((item) => {
      const searchable = normalizeText(`${item.title} ${item.content}`);
      const { score, reason } = scoreItem(
        messageNorm,
        tokens,
        searchable,
        item.category,
        intent,
        normalizeText(item.title)
      );
      return {
        id: item.id,
        title: item.title,
        content: item.content,
        category: item.category,
        score,
        reason,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const faqs: RetrievedFaq[] = (await faqsRepository
      .list(organizationId))
    .filter((item) => item.status === "active")
    .map((item) => {
      const searchable = normalizeText(`${item.question} ${item.answer}`);
      const { score, reason } = scoreItem(
        messageNorm,
        tokens,
        searchable,
        null,
        intent,
        normalizeText(item.question)
      );
      return { id: item.id, question: item.question, answer: item.answer, score, reason };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const allActiveServices = (await servicesRepository
      .list(organizationId))
    .filter((item) => item.status === "active");

  let services: RetrievedService[];
  if (wantsServiceList) {
    services = allActiveServices.slice(0, 8).map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      durationMinutes: item.durationMinutes,
      price: item.price,
      currency: item.currency,
      priceType: item.priceType,
      requiresConsultation: item.requiresConsultation,
      depositAmount: item.depositAmount,
      bookingEnabled: item.bookingEnabled,
      score: 2,
      reason: "full-list-request",
    }));
  } else {
    services = allActiveServices
      .map((item) => {
        const nameVariants = [item.name, ...(item.aliases ?? [])].map(normalizeText);
        const searchable = normalizeText(
          `${item.name} ${item.description} ${(item.aliases ?? []).join(" ")}`
        );
        let score = 0;
        let reason = "";
        for (const variant of nameVariants) {
          if (variant.length >= 3 && messageNorm.includes(variant)) {
            score += 3;
            reason = "exact-name-match";
            break;
          }
        }
        const overlaps = tokens.filter((token) => searchable.includes(token) && token.length >= 3);
        if (overlaps.length > 0) {
          score += Math.min(overlaps.length, 3);
          if (!reason) reason = `keyword-match(${overlaps.length})`;
        }
        return {
          id: item.id,
          name: item.name,
          description: item.description,
          durationMinutes: item.durationMinutes,
          price: item.price,
          currency: item.currency,
          priceType: item.priceType,
          requiresConsultation: item.requiresConsultation,
          depositAmount: item.depositAmount,
          bookingEnabled: item.bookingEnabled,
          score,
          reason,
        };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }

  const allActiveDepartments = (await departmentsRepository
      .list(organizationId))
    .filter((item) => item.status === "active");

  let departments: RetrievedDepartment[];
  if (wantsDepartmentList) {
    departments = allActiveDepartments.slice(0, 8).map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      score: 2,
      reason: "full-list-request",
    }));
  } else {
    departments = allActiveDepartments
      .map((item) => {
        const searchable = normalizeText(`${item.name} ${item.description}`);
        const { score, reason } = scoreItem(
          messageNorm,
          tokens,
          searchable,
          null,
          intent,
          normalizeText(item.name)
        );
        return { id: item.id, name: item.name, description: item.description, score, reason };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }

  return { knowledge, faqs, services, departments };
}
