export const site = {
  name: "ClinicOS",
  tagline: "إدارة عيادتك بذكاء — Smarter Care. Healthier Tomorrow.",
  promise: "Turn patient conversations into appointments — automatically.",
  description:
    "ClinicOS handles patient conversations across WhatsApp, answers common questions, qualifies inquiries, and helps turn conversations into appointments — 24/7.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

export const navLinks = [
  { href: "/product", label: "Product" },
  { href: "/#use-cases", label: "Solutions" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/pricing", label: "Pricing" },
];

export const trustItems = [
  "Role-based access",
  "Secure data handling",
  "Human oversight",
  "Controlled integrations",
  "Audit-ready workflows",
];
