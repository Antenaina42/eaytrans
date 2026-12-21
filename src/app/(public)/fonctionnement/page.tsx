import type { Metadata } from "next";
import { HowItWorksSection } from "@/components/landing/how-it-works";
import { DestinationSection } from "@/components/landing/destination-section";
import { CtaSection } from "@/components/landing/cta-section";

export const metadata: Metadata = {
  title: "Comment ça marche ?",
};

export default function FonctionnementPage() {
  return (
    <div className="pt-20">
      <HowItWorksSection />
      <DestinationSection />
      <CtaSection />
    </div>
  );
}
