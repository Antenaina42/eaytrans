import type { Metadata } from "next";
import { FaqSection } from "@/components/landing/faq-section";
import { CtaSection } from "@/components/landing/cta-section";

export const metadata: Metadata = {
  title: "FAQ",
};

export default function FaqPage() {
  return (
    <div className="pt-20">
      <FaqSection />
      <CtaSection />
    </div>
  );
}
