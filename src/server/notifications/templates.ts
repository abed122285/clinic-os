import { NotificationType } from "@/lib/types";

export interface TemplateVariables {
  patientName?: string | null;
  clinicName?: string | null;
  branchName?: string | null;
  doctorName?: string | null;
  serviceName?: string | null;
  appointmentDate?: string | null;
  appointmentTime?: string | null;
  cancellationReason?: string | null;
  queuePosition?: string | number | null;
  customMessage?: string | null;
  [key: string]: unknown;
}

export const DEFAULT_TEMPLATES: Partial<Record<NotificationType, { ar: string; en: string }>> = {
  APPOINTMENT_CONFIRMATION: {
    ar: "مرحباً {{patientName}}، تم تأكيد موعدك بنجاح في عيادة {{clinicName}}{{branchName}} لخدمة {{serviceName}} يوم {{appointmentDate}} الساعة {{appointmentTime}}.",
    en: "Hello {{patientName}}, your appointment has been confirmed at {{clinicName}}{{branchName}} for {{serviceName}} on {{appointmentDate}} at {{appointmentTime}}.",
  },
  APPOINTMENT_REMINDER_24H: {
    ar: "تذكير: مرحباً {{patientName}}، موعدك غداً في عيادة {{clinicName}}{{branchName}} لخدمة {{serviceName}} الساعة {{appointmentTime}}. نرجو تأكيد حضورك.",
    en: "Reminder: Hello {{patientName}}, your appointment is scheduled tomorrow at {{clinicName}}{{branchName}} for {{serviceName}} at {{appointmentTime}}.",
  },
  APPOINTMENT_REMINDER_2H: {
    ar: "تذكير: مرحباً {{patientName}}، موعدك اليوم خلال ساعتين في عيادة {{clinicName}}{{branchName}} الساعة {{appointmentTime}}. نتطلع لاستقبالك.",
    en: "Reminder: Hello {{patientName}}, your appointment is in 2 hours at {{clinicName}}{{branchName}} at {{appointmentTime}}.",
  },
  APPOINTMENT_CANCELLATION: {
    ar: "مرحباً {{patientName}}، نود إعلامك بأنه تم إلغاء موعدك في عيادة {{clinicName}}{{branchName}} المقرر يوم {{appointmentDate}} الساعة {{appointmentTime}}.",
    en: "Hello {{patientName}}, your appointment at {{clinicName}}{{branchName}} on {{appointmentDate}} at {{appointmentTime}} has been cancelled.",
  },
  APPOINTMENT_RESCHEDULED: {
    ar: "مرحباً {{patientName}}، تم إعادة جدولة موعدك في عيادة {{clinicName}}{{branchName}} إلى يوم {{appointmentDate}} الساعة {{appointmentTime}}.",
    en: "Hello {{patientName}}, your appointment at {{clinicName}}{{branchName}} has been rescheduled to {{appointmentDate}} at {{appointmentTime}}.",
  },
  FOLLOW_UP_POST_APPOINTMENT: {
    ar: "مرحباً {{patientName}}، نتمنى أن تكون زيارتك لعيادة {{clinicName}} موفقة ومريحة. نرجو مشاركتنا تقييمك للخدمة.",
    en: "Hello {{patientName}}, thank you for visiting {{clinicName}}. We hope you had a great experience. Please feel free to share your feedback.",
  },
  UNREAD_MESSAGE_ESCALATION: {
    ar: "تنبيه: محادثة معلقة وغير مقروءة تتطلب تدخل الموظف.",
    en: "Alert: Unread customer conversation pending staff response.",
  },
  NEW_LEAD_WELCOME: {
    ar: "أهلاً بك {{patientName}} في {{clinicName}}! يسعدنا تواصلك معنا وسيقوم فريقنا بمساعدتك في أقرب وقت.",
    en: "Welcome {{patientName}} to {{clinicName}}! Thank you for contacting us, our team will assist you shortly.",
  },
  INTERNAL_APPOINTMENT_ALERT: {
    ar: "موعد جديد: تم حجز موعد للمريض {{patientName}} يوم {{appointmentDate}} الساعة {{appointmentTime}}.",
    en: "New Appointment: Booked for {{patientName}} on {{appointmentDate}} at {{appointmentTime}}.",
  },
  INTERNAL_NEW_LEAD_ALERT: {
    ar: "عميل جديد: تواصل جديد من {{patientName}}.",
    en: "New Lead: New contact from {{patientName}}.",
  },
  INTERNAL_UNREAD_CONVERSATION_ALERT: {
    ar: "تنبيه محادثة: توجد محادثة معلقة للمريض {{patientName}} تتطلب الرد.",
    en: "Conversation Alert: Pending conversation for {{patientName}} requires attention.",
  },
};

export function renderTemplate(template: string, variables: TemplateVariables = {}): string {
  let result = template;
  for (const [key, val] of Object.entries(variables)) {
    const placeholder = new RegExp(`{{\\s*${key}\\s*}}`, "g");
    const replacement = val !== undefined && val !== null ? String(val) : "";
    result = result.replace(placeholder, replacement);
  }

  // Remove any unreplaced variables or double spaces
  result = result.replace(/{{\s*[\w.-]+\s*}}/g, "");
  result = result.replace(/\s+/g, " ").trim();
  return result;
}

export function getDefaultTemplate(type: NotificationType, lang: "ar" | "en" = "ar"): string {
  const t = DEFAULT_TEMPLATES[type];
  if (!t) return "";
  return t[lang] || t.ar;
}
