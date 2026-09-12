import type { Metadata } from "next";
import { PrivacyView } from "@/components/marketing/views/PrivacyView";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Clinic OS collects, uses, and protects information on this website.",
};

export default function PrivacyPage() {
  return <PrivacyView />;
}
