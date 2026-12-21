import type { Metadata } from "next";
import { ServicesSection } from "@/components/landing/services-section";
import { CtaSection } from "@/components/landing/cta-section";

export const metadata: Metadata = {
  title: "Nos services",
};

export default function ServicesPage() {
  return (
    <div className="pt-20">
      <ServicesSection />
      <CtaSection />
    </div>
  );
}
