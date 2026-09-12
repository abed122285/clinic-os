import type { Metadata } from "next";
import { ContactView } from "@/components/marketing/views/ContactView";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Request a demo of Clinic OS — usually responds within one business day.",
};

export default function ContactPage() {
  return <ContactView />;
}
