import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { toNumber } from "@/lib/utils";
import { PricingSection, type PublicTariffItem } from "@/components/landing/pricing-section";
import { CtaSection } from "@/components/landing/cta-section";

export const metadata: Metadata = {
  title: "Nos tarifs",
};

export const dynamic = "force-dynamic";

export default async function TarifsPage() {
  let tariffs: PublicTariffItem[] = [];
  let eurToMgaRate: number | null = null;

  try {
    const [dbTariffs, latestRate] = await Promise.all([
      prisma.tariff.findMany({
        where: { isActive: true },
        orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
      }),
      prisma.exchangeRate.findFirst({
        where: { fromCurrency: "EUR", toCurrency: "MGA" },
        orderBy: { effectiveDate: "desc" },
      }),
    ]);

    tariffs = dbTariffs.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      pricePerKg: t.pricePerKg !== null ? toNumber(t.pricePerKg) : null,
      pricePerM3: t.pricePerM3 !== null ? toNumber(t.pricePerM3) : null,
      pickupFee: t.pickupFee !== null ? toNumber(t.pickupFee) : null,
      extraFee: t.extraFee !== null ? toNumber(t.extraFee) : null,
      discountPercent: t.discountPercent !== null ? toNumber(t.discountPercent) : null,
      minimumCharge: t.minimumCharge !== null ? toNumber(t.minimumCharge) : null,
      currency: t.currency,
      billingBasis: t.billingBasis,
      isDefault: t.isDefault,
    }));

    if (latestRate) eurToMgaRate = toNumber(latestRate.rate);
  } catch {
    tariffs = [];
  }

  return (
    <div className="pt-20">
      <PricingSection tariffs={tariffs} eurToMgaRate={eurToMgaRate} />
      <CtaSection />
    </div>
  );
}
