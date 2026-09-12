import {
  servicesRepository,
  faqsRepository,
  knowledgeRepository,
  departmentsRepository,
} from "@/server/data/repository";
import { normalizeText } from "@/server/ai/language";
import type {
  ServiceItem,
  FaqItem,
  KnowledgeItem,
  DepartmentItem,
  KnowledgeCategory,
  ContentStatus,
  PriceType,
} from "@/lib/types";

export interface SearchClinicKnowledgeOptions {
  organizationId: string;
  query?: string;
  filters?: {
    departmentId?: string;
    category?: KnowledgeCategory | string;
    status?: ContentStatus;
    priceType?: PriceType;
    bookingEnabled?: boolean;
  };
  onlyPublished?: boolean; // Defaults to true
  limit?: number;
}

export interface SearchClinicKnowledgeResult {
  services: ServiceItem[];
  faqs: FaqItem[];
  knowledge: KnowledgeItem[];
  departments: DepartmentItem[];
  totalMatches: number;
}

const STOPWORDS = new Set([
  "في", "من", "على", "عن", "هل", "ما", "هذا", "هذه", "التي", "الذي", "الى", "و", "او", "ثم", "مع",
  "the", "a", "an", "is", "are", "do", "does", "you", "your", "we", "our", "of", "to", "for", "and", "or",
]);

function tokenize(text: string): string[] {
  return normalizeText(text)
    .split(/[^a-z0-9\u0600-\u06FF]+/)
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

export async function searchClinicKnowledge(
  options: SearchClinicKnowledgeOptions
): Promise<SearchClinicKnowledgeResult> {
  const { organizationId, query = "", filters = {}, onlyPublished = true, limit = 20 } = options;

  const rawQuery = query.trim();
  const queryNorm = normalizeText(rawQuery);
  const tokens = tokenize(rawQuery);
  const isSearchActive = queryNorm.length > 0;

  // 1. Fetch all items for this organization
  const [rawServices, rawFaqs, rawKnowledge, rawDepartments] = await Promise.all([
    servicesRepository.list(organizationId, {
      departmentId: filters.departmentId,
    }),
    faqsRepository.list(organizationId, {
      departmentId: filters.departmentId,
    }),
    knowledgeRepository.list(organizationId, {
      departmentId: filters.departmentId,
      category: filters.category as KnowledgeCategory,
    }),
    departmentsRepository.list(organizationId),
  ]);

  // 2. Filter by status: strictly exclude draft & archived if onlyPublished is true
  const isAllowedStatus = (status: ContentStatus) => {
    if (onlyPublished) {
      return status === "active";
    }
    if (filters.status) {
      return status === filters.status;
    }
    return true;
  };

  let services = rawServices.filter((s) => isAllowedStatus(s.status));
  let faqs = rawFaqs.filter((f) => isAllowedStatus(f.status));
  let knowledge = rawKnowledge.filter((k) => isAllowedStatus(k.status));
  let departments = rawDepartments.filter((d) => isAllowedStatus(d.status));

  // Additional filter checks
  if (filters.priceType) {
    services = services.filter((s) => s.priceType === filters.priceType);
  }
  if (filters.bookingEnabled !== undefined) {
    services = services.filter((s) => s.bookingEnabled === filters.bookingEnabled);
  }
  if (filters.category) {
    faqs = faqs.filter((f) => f.category === filters.category);
  }

  // 3. Score and rank if query is provided
  if (isSearchActive) {
    // Services scoring
    services = services
      .map((s) => {
        const nameNorm = normalizeText(s.name);
        const descNorm = normalizeText(s.description);
        const aliases = (s.aliases ?? []).map(normalizeText);
        const combined = `${nameNorm} ${descNorm} ${aliases.join(" ")}`;

        let score = 0;
        if (nameNorm.includes(queryNorm)) score += 10;
        else if (aliases.some((a) => a.includes(queryNorm))) score += 8;
        else if (descNorm.includes(queryNorm)) score += 5;

        const matchedTokens = tokens.filter((t) => combined.includes(t));
        score += matchedTokens.length * 2;

        return { item: s, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);

    // FAQs scoring
    faqs = faqs
      .map((f) => {
        const qNorm = normalizeText(f.question);
        const aNorm = normalizeText(f.answer);
        const combined = `${qNorm} ${aNorm}`;

        let score = 0;
        if (qNorm.includes(queryNorm)) score += 10;
        else if (aNorm.includes(queryNorm)) score += 5;

        const matchedTokens = tokens.filter((t) => combined.includes(t));
        score += matchedTokens.length * 2;

        return { item: f, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);

    // Knowledge scoring
    knowledge = knowledge
      .map((k) => {
        const titleNorm = normalizeText(k.title);
        const contentNorm = normalizeText(k.content);
        const combined = `${titleNorm} ${contentNorm}`;

        let score = 0;
        if (titleNorm.includes(queryNorm)) score += 10;
        else if (contentNorm.includes(queryNorm)) score += 5;

        const matchedTokens = tokens.filter((t) => combined.includes(t));
        score += matchedTokens.length * 2;

        return { item: k, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);

    // Departments scoring
    departments = departments
      .map((d) => {
        const nameNorm = normalizeText(d.name);
        const descNorm = normalizeText(d.description);
        const combined = `${nameNorm} ${descNorm}`;

        let score = 0;
        if (nameNorm.includes(queryNorm)) score += 10;
        else if (descNorm.includes(queryNorm)) score += 5;

        const matchedTokens = tokens.filter((t) => combined.includes(t));
        score += matchedTokens.length * 2;

        return { item: d, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }

  // Apply limits
  const limitedServices = services.slice(0, limit);
  const limitedFaqs = faqs.slice(0, limit);
  const limitedKnowledge = knowledge.slice(0, limit);
  const limitedDepartments = departments.slice(0, limit);

  return {
    services: limitedServices,
    faqs: limitedFaqs,
    knowledge: limitedKnowledge,
    departments: limitedDepartments,
    totalMatches:
      limitedServices.length + limitedFaqs.length + limitedKnowledge.length + limitedDepartments.length,
  };
}
