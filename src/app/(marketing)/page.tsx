import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { Hero } from "@/components/marketing/Hero";
import { TrustStrip } from "@/components/marketing/TrustStrip";
import { ProblemSection } from "@/components/marketing/ProblemSection";
import { SolutionSection } from "@/components/marketing/SolutionSection";
import { ProductShowcase } from "@/components/marketing/ProductShowcase";
import { FeatureCards } from "@/components/marketing/FeatureCards";
import { DashboardPreview } from "@/components/marketing/DashboardPreview";
import { HowItWorks } from "@/components/marketing/HowItWorks";
import { UseCases } from "@/components/marketing/UseCases";
import { PricingSection } from "@/components/marketing/PricingSection";
import { FAQSection } from "@/components/marketing/FAQSection";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main">
        <Hero />
        <TrustStrip />
        <ProblemSection />
        <SolutionSection />
        <ProductShowcase />
        <FeatureCards />
        <DashboardPreview />
        <HowItWorks />
        <UseCases />
        <PricingSection />
        <FAQSection />
      </main>
      <Footer />
    </>
  );
}
