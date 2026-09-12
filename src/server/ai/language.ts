import type { Language } from "./types";

const ARABIC_RANGE = /[\u0600-\u06FF]/g;
const LATIN_RANGE = /[A-Za-z]/g;

const FRENCH_DIACRITICS = /[éèêëàâäçîïôöùûüÿœæ]/i;
const FRENCH_KEYWORDS = /\b(bonjour|bonsoir|salut|merci|svp|rendez[- ]vous|horaires?|combien|co[uû]te|prix|docteur|m[eé]decin|clinique|annul(?:er|ation)?|d[eé]placer|urgence|sant[eé]|je|j'aimerais|voudrais|est[- ]ce|pouvez[- ]vous|avec|pour|dans|votre|vos|notre|nos)\b/i;
const ENGLISH_KEYWORDS = /\b(hello|hi|hey|please|appointment|schedule|doctor|clinic|cancel|reschedule|emergency|how much|cost|price|hours?|when|where|what|can i|i want|the|is|are|with|for)\b/i;

export function detectLanguage(message: string): Language {
  const arabicMatches = message.match(ARABIC_RANGE);
  const latinMatches = message.match(LATIN_RANGE);
  const arabicCount = arabicMatches?.length ?? 0;
  const latinCount = latinMatches?.length ?? 0;

  if (arabicCount === 0 && latinCount === 0) return "unknown";
  if (arabicCount >= latinCount * 2) return "ar";
  if (arabicCount > 0 && arabicCount >= latinCount) return "ar";

  if (latinCount > 0) {
    if (FRENCH_DIACRITICS.test(message) || FRENCH_KEYWORDS.test(message)) {
      return "fr";
    }
    if (ENGLISH_KEYWORDS.test(message)) {
      return "en";
    }
    if (latinCount >= arabicCount * 2) return "en";
  }

  return "unknown";
}

/** Normalize Arabic/Latin text for deterministic matching: lowercase, strip
 * diacritics/tatweel, unify alef and yaa variants, collapse whitespace. */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}
