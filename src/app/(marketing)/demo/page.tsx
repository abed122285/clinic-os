import type { Metadata } from "next";
import { DemoView } from "@/components/marketing/views/DemoView";

export const metadata: Metadata = {
  title: "Demo",
  description:
    "See Clinic OS in action — an interactive walkthrough of a patient conversation: intent, qualification, booking, and staff handoff.",
};

export default function DemoPage() {
  return <DemoView />;
}
