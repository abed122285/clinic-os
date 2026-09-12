import type { Metadata } from "next";
import { ProductView } from "@/components/marketing/views/ProductView";

export const metadata: Metadata = {
  title: "Product",
  description:
    "The AI receptionist built for modern clinics — AI conversations, lead qualification, appointment flow, human handoff, and analytics.",
};

export default function ProductPage() {
  return <ProductView />;
}
