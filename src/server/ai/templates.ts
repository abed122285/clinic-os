import { truncate } from "@/lib/format";
import type {
  Intent,
  Language,
  RetrievedContext,
  TenantAIConfig,
} from "./types";

interface TemplateParams {
  intent: Intent;
  language: Language;
  tenant: TenantAIConfig;
  retrieved: RetrievedContext;
}

/**
 * Deterministic, safe response templates for the unconfigured provider.
 * These are simulations — never presented as real model output. When a
 * template answers with clinic facts, it composes them exclusively from the
 * retrieved organization data (grounded by construction).
 */
export function templateFor(params: TemplateParams): string {
  const lang: "ar" | "fr" | "en" =
    params.language === "ar" ? "ar" : params.language === "fr" ? "fr" : "en";
  const { intent, retrieved } = params;

  switch (intent) {
    case "greeting":
      if (lang === "ar") return params.tenant.welcomeMessage.ar;
      if (lang === "fr") return params.tenant.welcomeMessage.fr ?? "Bienvenue ! 👋 Comment puis-je vous aider aujourd'hui ?";
      return params.tenant.welcomeMessage.en;

    case "human_handoff":
      if (lang === "ar") return params.tenant.defaultHandoffMessage.ar;
      if (lang === "fr") return params.tenant.defaultHandoffMessage.fr ?? "Bien sûr, je vous mets en relation avec un membre de l'équipe de la clinique.";
      return params.tenant.defaultHandoffMessage.en;

    case "service_information": {
      if (retrieved.services.length > 0) {
        if (lang === "ar") {
          const list = retrieved.services
            .map((s) => `• ${s.name} — ${s.currency} ${s.price} (${s.durationMinutes} دقيقة)`)
            .join("\n");
          return "هذه الخدمات المتوفرة لدينا حاليًا:\n" + list;
        }
        if (lang === "fr") {
          const list = retrieved.services
            .map((s) => `• ${s.name} — ${s.price} ${s.currency} (${s.durationMinutes} min)`)
            .join("\n");
          return "Voici nos services actuellement disponibles :\n" + list;
        }
        const enList = retrieved.services
          .map((s) => `• ${s.name} — ${s.currency} ${s.price} (${s.durationMinutes} min)`)
          .join("\n");
        return "Here are our currently available services:\n" + enList;
      }
      return fallback(lang);
    }

    case "service_price": {
      const top = retrieved.services[0];
      if (top && top.reason === "exact-name-match") {
        if (lang === "ar") {
          return `${top.name}: ${top.currency} ${top.price}. مدة الجلسة حوالي ${top.durationMinutes} دقيقة.${
            top.bookingEnabled ? "" : " (الحجز لهذه الخدمة غير مفعّل حاليًا)"
          }`;
        }
        if (lang === "fr") {
          return `${top.name} : ${top.price} ${top.currency}. La séance dure environ ${top.durationMinutes} minutes.${
            top.bookingEnabled ? "" : " (La réservation pour ce soin n'est pas activée actuellement)"
          }`;
        }
        return `${top.name}: ${top.currency} ${top.price}. The session takes about ${top.durationMinutes} minutes.`;
      }
      if (lang === "ar") {
        return "سأتحقق من معلومات الخدمة المتاحة لدي. إذا لم أجد المعلومة مؤكدة، سأحوّلك إلى فريق العيادة لمساعدتك.";
      }
      if (lang === "fr") {
        return "Je vérifie les informations confirmées de ce service. Si l'information n'est pas confirmée, je vous mettrai en contact avec l'équipe de la clinique.";
      }
      return "Let me check the confirmed service details we have. If I can't confirm it, I'll connect you with the clinic team.";
    }

    case "service_duration": {
      const top = retrieved.services[0];
      if (top && top.reason === "exact-name-match") {
        if (lang === "ar") return `${top.name}: تستغرق الجلسة حوالي ${top.durationMinutes} دقيقة.`;
        if (lang === "fr") return `${top.name} : la séance dure environ ${top.durationMinutes} minutes.`;
        return `${top.name}: the session takes about ${top.durationMinutes} minutes.`;
      }
      return fallback(lang);
    }

    case "treatment_preparation":
    case "treatment_aftercare": {
      const topKnowledge = retrieved.knowledge[0];
      const topFaq = retrieved.faqs[0];
      if (topFaq && topFaq.score >= 2) return topFaq.answer;
      if (topKnowledge && topKnowledge.score >= 2) return truncate(topKnowledge.content, 320);
      if (lang === "ar") {
        return "يرجى التواصل مع فريق العيادة للحصول على التعليمات الدقيقة والمؤكدة لجلستك.";
      }
      if (lang === "fr") {
        return "Veuillez contacter l'équipe de la clinique pour recevoir les consignes spécifiques et confirmées pour votre séance.";
      }
      return "Please check with the clinic team for confirmed, specific instructions regarding your treatment.";
    }

    case "appointment_request":
      if (lang === "ar") {
        return "بالتأكيد! يمكنني مساعدتك في بدء طلب الحجز. أخبرني بالخدمة والفرع والوقت المناسب لك، وسيقوم فريق العيادة بتأكيد الموعد.";
      }
      if (lang === "fr") {
        return "Certainement ! Je peux vous aider à préparer votre rendez-vous. Indiquez-moi le service et le créneau souhaité, et notre équipe le confirmera.";
      }
      return "Of course! I can start an appointment request for you. Tell me the service, branch and preferred time — the clinic team will confirm it.";

    case "appointment_reschedule":
    case "appointment_cancel":
      if (lang === "ar") {
        return "سأحوّل طلبك إلى فريق العيادة لمراجعة تفاصيل الموعد وتعديله بشكل مؤكد.";
      }
      if (lang === "fr") {
        return "Je transmets votre demande à l'équipe de la clinique pour vérifier et mettre à jour votre rendez-vous.";
      }
      return "I’ll pass your request to the clinic team to review and update your appointment.";

    case "appointment_status":
      if (lang === "ar") {
        return "لا أستطيع تأكيد تفاصيل الحجوزات حاليًا. سأحوّلك إلى فريق العيادة للتأكد من حالة موعدك.";
      }
      if (lang === "fr") {
        return "Je ne peux pas vérifier les détails de vos réservations pour l'instant. Je vous mets en relation avec l'équipe.";
      }
      return "I can’t confirm booking details at the moment. I’ll connect you with the clinic team to check your appointment status.";

    case "service_availability":
      if (lang === "ar") {
        return "لا أستطيع تأكيد المواعيد المتاحة في الوقت الحالي. سجّل لي طلبك وسيتولى الفريق تأكيد الوقت المناسب لك.";
      }
      if (lang === "fr") {
        return "Je ne peux pas confirmer les disponibilités directement. Transmettez-moi votre souhait et l'équipe vous proposera un horaire.";
      }
      return "I can’t confirm available times right now. Share your request and the team will confirm a suitable time.";

    case "medical_question":
      if (lang === "ar") {
        return "أتفهم قلقك. لا أستطيع تقديم تشخيص أو وصف علاج، لكن أنصحك بزيارة الطبيب لتقييم الحالة بشكل صحيح. هل أحوّلك إلى فريق العيادة أو أساعدك في حجز موعد؟";
      }
      if (lang === "fr") {
        return "Je comprends votre situation. Je ne peux pas poser de diagnostic ni prescrire de traitement, mais je vous recommande de consulter un praticien. Souhaitez-vous être mis en relation avec la clinique ou prendre rendez-vous ?";
      }
      return "I understand your concern. I can’t diagnose or prescribe, but I recommend seeing a clinician for proper evaluation. Shall I connect you with the clinic team or help you request an appointment?";

    case "emergency":
      if (lang === "ar") {
        return "هذه الحالة تحتاج تقييمًا طبيًا عاجلًا. إذا كانت الأعراض شديدة، تواصل مع الإسعاف فورًا. سأحوّل محادثتك الآن إلى فريق العيادة لمساعدتك بأسرع وقت.";
      }
      if (lang === "fr") {
        return "Cette situation nécessite une prise en charge médicale urgente. Si les symptômes sont sévères, contactez immédiatement les urgences médicales. J'alerte l'équipe de la clinique dès maintenant.";
      }
      return "This needs urgent medical evaluation. If symptoms are severe, contact emergency services immediately. I’m escalating your conversation to the clinic team now.";

    case "complaint":
      if (lang === "ar") {
        return "نأسف حقًا على هذه التجربة، وملاحظتك مهمة بالنسبة لنا. سأحوّل محادثتك مباشرة إلى مسؤول الفريق لمتابعة الأمر معك.";
      }
      if (lang === "fr") {
        return "Nous sommes désolés pour cette situation et votre retour est essentiel. Je transmets directement votre message à un responsable de l'équipe.";
      }
      return "We’re truly sorry about this experience — your feedback matters. I’m connecting you directly with the team lead to follow up.";

    case "opening_hours":
    case "location":
    case "payment_information":
    case "insurance_information":
    case "clinic_information":
    case "department_information":
    case "general_faq": {
      const topKnowledge = retrieved.knowledge[0];
      const topFaq = retrieved.faqs[0];
      if (topFaq && topFaq.score >= 2) {
        return topFaq.answer;
      }
      if (topKnowledge && topKnowledge.score >= 2) {
        return truncate(topKnowledge.content, 320);
      }
      return fallback(lang);
    }

    case "unknown":
    default:
      if (lang === "ar") return "لم أتمكن من تحديد طلبك بدقة. هل يمكنك توضيح ما تحتاج إليه؟";
      if (lang === "fr") return "Je n'ai pas bien compris votre demande. Pourriez-vous préciser votre besoin ?";
      return "I couldn’t quite understand your request. Could you clarify what you need?";
  }
}

function fallback(lang: "ar" | "fr" | "en"): string {
  if (lang === "ar") {
    return "ليس لدي معلومة موثوقة حول هذا حاليًا، ولا أريد أعطيك معلومة غير مؤكدة. أستطيع تحويلك إلى أحد أعضاء فريق العيادة للمساعدة.";
  }
  if (lang === "fr") {
    return "Je ne dispose pas d'informations vérifiées à ce sujet pour le moment. Je peux vous orienter vers un membre de l'équipe de la clinique.";
  }
  return "I don’t have reliable information on that right now, and I won’t guess. I can connect you with a member of the clinic team.";
}
