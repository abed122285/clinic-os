import type { Metadata } from "next";
import { TermsView } from "@/components/marketing/views/TermsView";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms governing use of the Clinic OS website.",
};

export default function TermsPage() {
  return <TermsView />;
}
