import type { Language } from "./types";

/** Safe multilingual fallback used whenever the AI is unavailable or rejected. */
export function safeFallbackText(language: string | Language): string {
  if (language === "ar") {
    return "ليس لدي معلومة مؤكدة للإجابة على هذا الآن، وأستطيع تحويلك إلى فريق العيادة للمساعدة.";
  }
  if (language === "fr") {
    return "Je ne dispose pas d'informations confirmées à ce sujet pour le moment. Je peux vous mettre en relation avec l'équipe de la clinique.";
  }
  return "I don’t have enough confirmed information to answer that. I can connect you with the clinic team.";
}
