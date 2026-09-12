import type { Metadata } from "next";
import { PricingView } from "@/components/marketing/views/PricingView";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple pricing for Clinic OS — Starter, Pro, and Enterprise plans for single clinics through multi-location groups.",
};

export default function PricingPage() {
  return <PricingView />;
}
