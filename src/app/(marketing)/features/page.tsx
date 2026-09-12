import type { Metadata } from "next";
import { FeaturesView } from "@/components/marketing/views/FeaturesView";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Five systems: AI communication, lead conversion, appointment operations, team collaboration, and analytics.",
};

export default function FeaturesPage() {
  return <FeaturesView />;
}
