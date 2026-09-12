import { normalizeText } from "./language";
import type { Intent, IntentEntities, IntentResult } from "./types";

interface IntentRule {
  intent: Intent;
  patterns: RegExp[];
  requiresHuman?: boolean;
  requiresMedicalCaution?: boolean;
}

/**
 * Deterministic fallback classifier. Isolated here so a future AI-based
 * classifier can replace classifyIntent() without touching the engine.
 * Conservative by design: no match → "unknown".
 */
const RULES: IntentRule[] = [
  {
    intent: "emergency",
    requiresHuman: true,
    requiresMedicalCaution: true,
    patterns: [
      /نزيف شديد/, /نزيف غزير|دم كثير/,
      /شديد.{0,10}نزيف/, /نزيف.{0,10}شديد/, /نزيف.{0,10}غزير/,
      /\bbleeding.{0,25}(severe|heavy|a lot|won'?t stop)/, /(severe|heavy).{0,15}bleeding/,
      /صعوبه في التنفس|صعوبة التنفس|اقدر اتنفس|ما اقدر اتنفس/,
      /فقدان الوعي|اغماء عليه|فقد وعيه/, /الم في الصدر/, /حادث خطير/,
      /انتحار|اذي نفسي|اؤذي نفسي/,
      /severe bleeding|heavy bleeding|bleeding a lot/, /can'?t breathe|difficulty breathing/,
      /unconscious|passed out/, /chest pain/, /suicid|kill myself|hurt myself|self[- ]harm/,
      /severe trauma|serious accident/,
      /saignement (grave|abondant|sévère)|hémorragie/,
      /difficulté à respirer|ne peux pas respirer|étouffement/,
      /perte de connaissance|évanouissement|inconscient/,
      /douleur (à la poitrine|thoracique)/,
      /suicide|me blesser|automutilation/,
      /urgence médicale grave/,
    ],
  },
  {
    intent: "complaint",
    requiresHuman: true,
    patterns: [
      /شكوي|اشتكي|تعامل سيء|خدمه سيئه|سيئ جدا|محتار ومضايق/, /مضايق|غضبان|زعلان/,
      /terrible|awful|worst|rude|complain|complaint|unacceptable|angry/,
      /plainte|mauvais service|service médiocre|inacceptable|furieux|mécontent/,
    ],
  },
  {
    intent: "human_handoff",
    requiresHuman: true,
    patterns: [
      /موظف|بشري|انسان|حوّلني|حولني|تحويل للموظفين|عضو من الفريق|احكي مع احد/,
      /human|real person|speak to (a )?(someone|agent|staff|person)|talk to (a )?(human|agent|staff)|let me talk/,
      /parler à (un )?(humain|agent|conseiller|quelqu'un)|transférer à un agent|assistance humaine/,
    ],
  },
  {
    intent: "treatment_preparation",
    patterns: [
      /صيام قبل|تحضير قبل|تجهيز للجلسة|تعليمات قبل|ارشادات قبل|ماذا افعل قبل/,
      /preparation before|pre-op|fasting before|instructions before|how to prepare/,
      /préparation avant|instructions avant|jeûne avant|comment se préparer/,
    ],
  },
  {
    intent: "treatment_aftercare",
    patterns: [
      /عناية بعد|تعليمات بعد|نصائح بعد|ارشادات بعد|بعد الجلسة|بعد العملية/,
      /aftercare|instructions after|post-op|recovery after|care after/,
      /soins après|consignes après|récupération après|après le traitement/,
    ],
  },
  {
    intent: "appointment_reschedule",
    patterns: [
      /تغيير الموعد|اعاده جدوله|اجدول|تاجيل الموعد|الغاء وتاجيل/, /reschedul|change my appointment|move my appointment/,
      /reporter|déplacer (mon )?rendez-vous|changer (mon )?rendez-vous|reprogrammer/,
    ],
  },
  {
    intent: "appointment_cancel",
    patterns: [
      /الغاء الموعد|الغي موعد|الغي الحجز/,
      /cancel my appointment|cancel the appointment|cancel booking/,
      /annuler (mon )?rendez-vous|annulation (de )?rendez-vous/,
    ],
  },
  {
    intent: "appointment_status",
    patterns: [
      /هل تم الحجز|تم حجز موعدي|حاله الموعد|موعدي مؤكد/,
      /did you book|is my appointment|booking status|my booking status/,
      /statut de (mon )?rendez-vous|mon rendez-vous est-il confirmé|vérifier mon rendez-vous/,
    ],
  },
  {
    intent: "appointment_request",
    patterns: [
      /حجز موعد|احجز موعد|ابي احجز|ابغى احجز|اريد حجز|عايز احجز|موعد جديد|سجل حجز/,
      /book an appointment|book appointment|make a booking|schedule an appointment|i want to book/,
      /prendre (un )?rendez-vous|réserver (un )?rendez-vous|je veux un rendez-vous/,
    ],
  },
  {
    intent: "service_price",
    patterns: [
      /كم سعر|بكم|السعر|تكلفه|رسوم|كم تبلغ/,
      /how much (is|does|do)|what'?s? the price|the cost|price of|fees?/,
      /combien coûte|quel est le prix|tarif|coût de/,
    ],
  },
  {
    intent: "service_duration",
    patterns: [
      /كم مده|مدة الجلسه|كم دقيقة|كم وقت/,
      /how long does|duration|how many minutes/,
      /durée de la séance|combien de temps dure/,
    ],
  },
  {
    intent: "service_availability",
    patterns: [
      /متاح|متوفر|متوفره|متى يتوفر/,
      /available|availability|in stock/,
      /disponible|disponibilité|créneaux disponibles/,
    ],
  },
  {
    intent: "opening_hours",
    patterns: [
      /ساعات العمل|الدوام|متى تفتحون|متى تسكرون|وقت الدوام/,
      /opening hours|working hours|what time do you (open|close)|are you open/,
      /horaires d'ouverture|heures de travail|quand êtes-vous ouverts|ouvert le/,
    ],
  },
  {
    intent: "location",
    patterns: [
      /وين موقع|اين موقع|موقعكم|العنوان|مكان العيادة|فروعكم/,
      /where are you|your location|address|location of the clinic|branches? location/,
      /où êtes-vous|votre adresse|localisation|où se trouve la clinique/,
    ],
  },
  {
    intent: "payment_information",
    patterns: [
      /طرق الدفع|طريقة الدفع|اداء|بطاقة|فيزا|مدى|نقدي|دفع/,
      /payment|pay by|credit card|cash or card|mada/,
      /moyens de paiement|comment payer|carte bancaire|espèces/,
    ],
  },
  {
    intent: "insurance_information",
    patterns: [
      /تأمين|تامين طبي|شركات التأمين/,
      /insurance|covered by insurance/,
      /assurance|mutuelle|couvert par l'assurance/,
    ],
  },
  {
    intent: "department_information",
    patterns: [
      /الاقسام|قسم|اي قسم|الاجزاء/,
      /departments?|which department/,
      /départements|services médicaux|spécialités/,
    ],
  },
  {
    intent: "clinic_information",
    patterns: [
      /عن العيادة|من نحن|معلومات عن|تعريف بالعيادة/,
      /about the clinic|tell me about|who are you(?!.*doctor)/,
      /à propos de la clinique|qui êtes-vous|présentation/,
    ],
  },
  {
    intent: "general_faq",
    patterns: [/مواقف السيارات|باركن|واي فاي|parking|wi-?fi/],
  },
  {
    intent: "service_information",
    patterns: [
      /خدماتكم|خدمات العيادة|ما خدمات|وش خدمات|الخدمات المتاحه|قائمه الخدمات/,
      /what services|services do you offer|list of services|treatments do you offer/,
      /quels services|liste des soins|traitements proposés/,
    ],
  },
  {
    intent: "medical_question",
    requiresMedicalCaution: true,
    patterns: [
      /عندي الم|وجعاني|وجع|تورم|انتفاخ|دواء|وصفه|نصيحه طبيه|حساسيه/,
      /i have pain|it hurts|toothache|swelling|medicine|antibiotic|medical advice|symptom/,
      /j'ai mal|douleur|médicament|ordonnance|fièvre|gonflement|conseil médical|symptôme/,
    ],
  },
  {
    intent: "greeting",
    patterns: [
      /^السلام عليكم/, /سلام عليكم/, /^مرحبا/, /^هلا/, /^اهلا/, /صباح الخير|مساء الخير/,
      /^(hello|hi|hey)\b/, /^good (morning|afternoon|evening)/, /^مرحبتين/,
      /^(bonjour|bonsoir|salut)\b/i,
    ],
  },
];

export function classifyIntent(rawMessage: string): IntentResult {
  const message = normalizeText(rawMessage);

  let best: IntentRule | null = null;
  let bestHits = 0;

  for (const rule of RULES) {
    const hits = rule.patterns.reduce((count, pattern) => (pattern.test(message) ? count + 1 : count), 0);
    if (hits > bestHits) {
      best = rule;
      bestHits = hits;
    }
  }

  if (!best || bestHits === 0) {
    return {
      intent: "unknown",
      confidence: 0.2,
      entities: {},
      requiresHuman: false,
      requiresMedicalCaution: false,
    };
  }

  const confidence = Math.min(0.55 + bestHits * 0.12 + (best.intent === "emergency" ? 0.25 : 0), 0.94);

  return {
    intent: best.intent,
    confidence: Number(confidence.toFixed(2)),
    entities: extractEntities(message),
    requiresHuman: Boolean(best.requiresHuman),
    requiresMedicalCaution: Boolean(best.requiresMedicalCaution),
  };
}

function extractEntities(message: string): IntentEntities {
  const entities: IntentEntities = {};

  const phone = message.match(/(\+?9665\d{8}|05\d{8})/);
  if (phone) entities.phone = phone[1];

  const time = message.match(/\b(\d{1,2}(:\d{2})?\s?(am|pm))\b/i) ?? message.match(/\b(\d{1,2}:\d{2})\b/);
  if (time) entities.time = time[1];

  if (/اليوم\b|\btoday\b|aujourd'hui/i.test(message)) entities.date = "today";
  else if (/بكرة|غدا\b|tomorrow|demain/i.test(message)) entities.date = "tomorrow";

  return entities;
}

/** Match the patient message against known service names/aliases. Never invents
 * an entity — returns null when nothing clearly matches. */
export function matchServiceEntity(
  rawMessage: string,
  candidates: { name: string; aliases?: string[] }[]
): string | null {
  const message = normalizeText(rawMessage);
  // First try exact phrase match (high confidence)
  for (const candidate of candidates) {
    const variants = [candidate.name, ...(candidate.aliases ?? [])].map(normalizeText);
    for (const variant of variants) {
      if (variant.length >= 3 && message.includes(variant)) return candidate.name;
    }
  }
  // Fallback: token overlap for English partial matches (e.g., "teeth cleaning" → "Dental Cleaning" via "cleaning")
  const messageTokens = new Set(message.split(/[^a-z0-9\u0600-\u06FF]+/).filter((t) => t.length >= 4));
  let best: string | null = null;
  let bestScore = 0;
  for (const candidate of candidates) {
    const nameTokens = normalizeText(candidate.name).split(/[^a-z0-9\u0600-\u06FF]+/).filter((t) => t.length >= 4);
    let score = 0;
    for (const token of nameTokens) {
      if (messageTokens.has(token)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = candidate.name;
    }
  }
  if (bestScore > 0) return best;
  return null;
}
