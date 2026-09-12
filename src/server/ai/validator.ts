import type { Intent, RetrievedContext } from "./types";

export type ValidationFailure =
  | "empty-response"
  | "excessive-length"
  | "unsupported-booking-confirmation"
  | "unsupported-price"
  | "unsupported-hours"
  | "unsupported-insurance";

export type ValidationResult = { ok: true } | { ok: false; reason: ValidationFailure };

const BOOKING_CONFIRMATION =
  /(تم تأكيد الحجز|تم تأكيد موعدك|حجزك مؤكد|موعدك مؤكد|تم الحجز بنجاح|booking (is )?confirmed|appointment (is )?confirmed|successfully booked|rendez-vous (?:est )?confirmé|réservation (?:est )?confirmée)/i;

const CURRENCY_AMOUNTS = [
  /(\d[\d,]*(?:\.\d+)?)\s*(?:sar|ر\.س|ريال|﷼|eur|€)/gi,
  /(?:sar|ر\.س|ريال|eur|€)\s*(\d[\d,]*(?:\.\d+)?)/gi,
];

const TIME_PATTERNS = [/\b\d{1,2}(:\d{2})?\s?(?:am|pm)\b/gi, /\b([01]?\d|2[0-3]):[0-5]\d\b/g];

const INSURANCE_ACCEPTANCE =
  /((نقبل|نتعامل مع)\s*(مع)?\s*(شركات\s*)?التأمين|we accept insurance|covered by insurance|insurance is accepted|nous acceptons les assurances|couvert par l'assurance)/i;

/**
 * Deterministic claim-support validator. Each rule checks that clinic-specific
 * claims in the response text are backed by the retrieved organization data.
 * This is intentionally rule-based and isolated — rules can be replaced or
 * extended when a stronger validation layer is introduced.
 */
export function validateResponse(
  text: string,
  intent: Intent,
  retrieved: RetrievedContext
): ValidationResult {
  if (!text || text.trim().length === 0) return { ok: false, reason: "empty-response" };
  if (text.length > 1500) return { ok: false, reason: "excessive-length" };

  if (BOOKING_CONFIRMATION.test(text)) {
    return { ok: false, reason: "unsupported-booking-confirmation" };
  }

  const retrievedText = [
    ...retrieved.knowledge.map((k) => `${k.title} ${k.content}`),
    ...retrieved.faqs.map((f) => `${f.question} ${f.answer}`),
    ...retrieved.services.map((s) => `${s.name} ${s.description}`),
    ...retrieved.departments.map((d) => `${d.name} ${d.description}`),
  ]
    .join(" \n ")
    .toLowerCase();

  for (const pattern of CURRENCY_AMOUNTS) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text)) !== null) {
      const literal = match[0].toLowerCase().trim();
      const numeric = Number(match[1].replace(/,/g, ""));
      const priceBacked = retrieved.services.some(
        (service) =>
          service.price === numeric ||
          service.currency.toLowerCase() + " " + service.price === literal ||
          `${service.price} ${service.currency.toLowerCase()}` === literal
        );
      if (!priceBacked && !retrievedText.includes(literal)) {
        return { ok: false, reason: "unsupported-price" };
      }
    }
  }

  // Only enforce hour-token backing for hours/location intents, where a wrong
  // time claim would be a fabricated clinic fact.
  if (intent === "opening_hours" || intent === "location") {
    for (const pattern of TIME_PATTERNS) {
      pattern.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(text)) !== null) {
        const literal = match[0].toLowerCase();
        if (!retrievedText.includes(literal)) {
          return { ok: false, reason: "unsupported-hours" };
        }
      }
    }
  }

  if (INSURANCE_ACCEPTANCE.test(text)) {
    const backed =
      retrieved.knowledge.some((item) => item.category === "insurance") ||
      retrieved.faqs.some((item) => /تأمين|insurance/i.test(item.answer));
    if (!backed) return { ok: false, reason: "unsupported-insurance" };
  }

  return { ok: true };
}
