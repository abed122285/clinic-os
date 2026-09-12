import type { Metadata } from "next";
import { SecurityView } from "@/components/marketing/views/SecurityView";

export const metadata: Metadata = {
  title: "Security",
  description:
    "Security & Data Protection at Clinic OS — encryption, access controls, secure infrastructure, human oversight, and retention policies.",
};

export default function SecurityPage() {
  return <SecurityView />;
}
