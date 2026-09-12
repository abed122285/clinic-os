import type { Metadata } from "next";
import { HowItWorksView } from "@/components/marketing/views/HowItWorksView";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "From the first patient message to a booked visit — five steps, one calm system.",
};

export default function HowItWorksPage() {
  return <HowItWorksView />;
}
