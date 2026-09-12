import {
  AlarmClock,
  BarChart3,
  Building2,
  CalendarCheck2,
  CalendarPlus,
  CalendarX2,
  Clock,
  Inbox,
  History,
  KeyRound,
  ListChecks,
  Lock,
  MessageCircle,
  MessagesSquare,
  Network,
  Reply,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Timer,
  UserCheck,
  UsersRound,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type IconItem = { icon: LucideIcon };

export const problems: (IconItem & { title: string; body: string })[] = [
  {
    icon: Clock,
    title: "Slow responses",
    body: "Staff get busy. Patients wait. Momentum dies within minutes.",
  },
  {
    icon: MessagesSquare,
    title: "Repetitive questions",
    body: "Services, prices, hours, branches — the same questions, again and again.",
  },
  {
    icon: CalendarX2,
    title: "Missed appointments",
    body: "By the time someone replies, the patient has already messaged another clinic.",
  },
];

export const problemFlow = [
  "Instagram Ad",
  "WhatsApp",
  "“How much is Invisalign?”",
  "Waiting…",
  "Lost Lead",
];

export const workflowSteps: (IconItem & { label: string })[] = [
  { icon: Inbox, label: "Message" },
  { icon: Search, label: "Understand" },
  { icon: Reply, label: "Respond" },
  { icon: ListChecks, label: "Qualify" },
  { icon: CalendarPlus, label: "Book" },
  { icon: UsersRound, label: "Handoff" },
];

export const aiTasks = [
  "FAQs",
  "Services",
  "Branches",
  "Availability",
  "Lead qualification",
  "Follow-ups",
];

export const teamTasks = [
  "Complex cases",
  "Special requests",
  "Clinical questions",
  "High-value patients",
];

export const featureCards: (IconItem & { title: string; body: string })[] = [
  {
    icon: Zap,
    title: "Respond instantly",
    body: "Answer routine patient questions around the clock.",
  },
  {
    icon: ListChecks,
    title: "Qualify every conversation",
    body: "Understand what the patient needs before your team steps in.",
  },
  {
    icon: CalendarCheck2,
    title: "Convert conversations",
    body: "Guide patients toward the right service and booking flow.",
  },
  {
    icon: UsersRound,
    title: "Human when needed",
    body: "Seamlessly hand complex conversations to your team.",
  },
];

export const metrics: (IconItem & { label: string; value: string })[] = [
  { icon: MessageCircle, label: "Conversations", value: "1,284" },
  { icon: UserCheck, label: "Qualified Leads", value: "436" },
  { icon: CalendarCheck2, label: "Booking Requests", value: "182" },
  { icon: UsersRound, label: "Human Handoffs", value: "74" },
  { icon: Timer, label: "Avg Response", value: "<10 sec" },
];

export const recentActivity: {
  label: string;
  status: string;
  tone: "neutral" | "success" | "navy";
}[] = [
  { label: "New Lead", status: "Engaged", tone: "neutral" },
  { label: "Booking Requested", status: "Qualified", tone: "success" },
  { label: "Human Handoff", status: "With staff", tone: "navy" },
  { label: "Appointment Confirmed", status: "Booked", tone: "success" },
];

export const homeSteps: { num: string; title: string; body: string }[] = [
  {
    num: "01",
    title: "Capture",
    body: "Receives messages from your communication channels.",
  },
  {
    num: "02",
    title: "Qualify",
    body: "Understands what the patient needs and gathers the important details.",
  },
  {
    num: "03",
    title: "Convert",
    body: "Routes the conversation to a booking or the right staff member.",
  },
];

export const storyChain = ["MESSAGE", "UNDERSTAND", "QUALIFY", "BOOK"];

export const useCases: (IconItem & { title: string; body: string })[] = [
  {
    icon: Stethoscope,
    title: "Dental Clinics",
    body: "Turn WhatsApp conversations into qualified dental appointments.",
  },
  {
    icon: Building2,
    title: "Medical Centers",
    body: "Route patients to the right service, department or branch.",
  },
  {
    icon: Network,
    title: "Multi-Branch Clinics",
    body: "Give every patient a clear path to the right location.",
  },
];

export const pricingTiers: {
  name: string;
  desc: string;
  price: string | null;
  suffix: string;
  cta: string;
  popular?: boolean;
}[] = [
  {
    name: "Starter",
    desc: "For single clinics",
    price: "799 SAR",
    suffix: "/ month",
    cta: "Book a Demo",
  },
  {
    name: "Pro",
    desc: "For growing clinics",
    price: "1,499 SAR",
    suffix: "/ month",
    cta: "Book a Demo",
    popular: true,
  },
  {
    name: "Enterprise",
    desc: "For multi-location groups",
    price: null,
    suffix: "",
    cta: "Talk to sales",
  },
];

export const faqs: { q: string; a: string }[] = [
  {
    q: "Does Clinic OS replace our reception team?",
    a: "No. Clinic OS handles the routine — FAQs, services, working hours, branches — and hands complex or sensitive conversations to your team with full context. AI handles the routine. Your team handles what matters.",
  },
  {
    q: "Which channel does it run on?",
    a: "Clinic OS is WhatsApp-first. Patients talk to it in the app they already use — no new software for them to install.",
  },
  {
    q: "Does it support Arabic conversations?",
    a: "Yes. Clinic OS is designed for natural Arabic conversations, and handles Arabic and English side by side.",
  },
  {
    q: "We operate several branches. Is that supported?",
    a: "Yes. Patients are routed to the right branch based on service, location and availability — built for multi-branch clinic groups.",
  },
  {
    q: "Can it connect to our existing booking workflow?",
    a: "The architecture is built to connect to your existing booking workflow. We don’t claim any specific integration until it is implemented and verified with you.",
  },
  {
    q: "How do we get started?",
    a: "Book a demo through the contact page. A member of the team usually responds within one business day.",
  },
];

export const hiwSteps: { num: string; title: string; body: string }[] = [
  {
    num: "01",
    title: "A patient sends a message.",
    body: "From an ad, a social profile or your website — it lands in WhatsApp.",
  },
  {
    num: "02",
    title: "Clinic OS responds instantly.",
    body: "No waiting, no missed openings. The reply goes out in seconds.",
  },
  {
    num: "03",
    title: "The conversation becomes structured.",
    body: "Service, branch, preferred time and intent are captured as structured lead data.",
  },
  {
    num: "04",
    title: "The patient moves toward booking.",
    body: "Qualified conversations are guided toward an appointment request.",
  },
  {
    num: "05",
    title: "Your team takes over when human attention is needed.",
    body: "Complex cases and clinical questions go straight to your staff — with full context.",
  },
];

export const featureSystems: (IconItem & {
  title: string;
  points: string[];
})[] = [
  {
    icon: MessageCircle,
    title: "AI Communication",
    points: [
      "WhatsApp conversations",
      "24/7 availability",
      "Natural Arabic conversations",
      "FAQ automation",
    ],
  },
  {
    icon: UserCheck,
    title: "Lead Conversion",
    points: ["Lead qualification", "Intent detection", "Service selection", "Branch routing"],
  },
  {
    icon: CalendarCheck2,
    title: "Appointment Operations",
    points: [
      "Appointment requests",
      "Reminders",
      "Follow-ups",
      "No-show prevention",
    ],
  },
  {
    icon: UsersRound,
    title: "Team Collaboration",
    points: [
      "Human handoff",
      "Conversation history",
      "Lead status",
      "Staff notifications",
    ],
  },
  {
    icon: BarChart3,
    title: "Analytics",
    points: [
      "Conversations",
      "Qualified leads",
      "Bookings",
      "Response time",
      "Conversion metrics",
    ],
  },
];

export const securityPractices: (IconItem & {
  title: string;
  body: string;
})[] = [
  {
    icon: Lock,
    title: "Data encryption",
    body: "Data is encrypted in transit across every connection.",
  },
  {
    icon: KeyRound,
    title: "Access controls",
    body: "Role-based access so each staff member sees only what their role allows.",
  },
  {
    icon: Server,
    title: "Secure infrastructure",
    body: "Hardened infrastructure with controlled, reviewed integrations.",
  },
  {
    icon: UserCheck,
    title: "Human oversight",
    body: "People stay in the loop. AI escalates — humans decide.",
  },
  {
    icon: History,
    title: "Data retention policies",
    body: "Defined retention and deletion practices appropriate to healthcare data.",
  },
];

export const alarmIcon = AlarmClock;
export const shieldIcon = ShieldCheck;
export const sparkIcon = Sparkles;
