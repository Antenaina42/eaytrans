import prisma from "@/lib/prisma";
import { toNumber } from "@/lib/utils";
import { listPickupSchedulesSafe } from "@/lib/pickup-schedules";
import { getCompanySettingsSafe } from "@/lib/company-settings";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works";
import { ServicesSection } from "@/components/landing/services-section";
import {
  PickupScheduleSection,
  type PublicScheduleCard,
} from "@/components/landing/pickup-schedule-section";
import { ContainerPreviewSection, type PublicContainerSnapshot } from "@/components/landing/container-preview";
import { DestinationSection } from "@/components/landing/destination-section";
import {
  PricingSection,
  type PublicTariffItem,
} from "@/components/landing/pricing-section";
import { FaqSection } from "@/components/landing/faq-section";
import { CtaSection } from "@/components/landing/cta-section";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  let snapshot: PublicContainerSnapshot | null = null;
  let tariffs: PublicTariffItem[] = [];
  let schedules: PublicScheduleCard[] = [];
  let eurToMgaRate: number | null = null;
  let departurePort = "Le Havre / Paris-Nord";
  let arrivalPort = "Toamasina (Tamatave)";

  try {
    const [settings, activeContainer, dbTariffs, latestRate, dbSchedules] = await Promise.all([
      getCompanySettingsSafe(),
      prisma.container.findFirst({
        where: { status: { in: ["CREATED", "LOADING", "FULL"] } },
        orderBy: { updatedAt: "desc" },
        include: { _count: { select: { parcels: true } } },
      }),
      prisma.tariff.findMany({
        where: { isActive: true },
        orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
      }),
      prisma.exchangeRate.findFirst({
        where: { fromCurrency: "EUR", toCurrency: "MGA" },
        orderBy: { effectiveDate: "desc" },
      }),
      listPickupSchedulesSafe({ publicOnly: true, take: 6 }),
    ]);

    schedules = dbSchedules.map((s) => ({
      id: s.id,
      title: s.title,
      city: s.city,
      postalCode: s.postalCode,
      region: s.region,
      meetingPoint: s.meetingPoint,
      collectionDate: s.collectionDate.toISOString(),
      collectionEndDate: s.collectionEndDate ? s.collectionEndDate.toISOString() : null,
      startTime: s.startTime,
      endTime: s.endTime,
      driverName: s.driverName,
      contactPhone: s.contactPhone,
      notes: s.notes,
      status: s.status,
      isPublished: s.isPublished,
    }));

    if (settings?.defaultDeparturePort) departurePort = settings.defaultDeparturePort;
    if (settings?.defaultArrivalPort) arrivalPort = settings.defaultArrivalPort;

    if (activeContainer) {
      snapshot = {
        containerNumber: activeContainer.containerNumber,
        capacityM3: toNumber(activeContainer.capacityM3),
        maxWeightKg: toNumber(activeContainer.maxWeightKg),
        usedVolumeM3: toNumber(activeContainer.usedVolumeM3),
        usedWeightKg: toNumber(activeContainer.usedWeightKg),
        parcelCount: activeContainer._count.parcels,
        isDemo: activeContainer.isDemo,
      };
    }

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

    if (latestRate) {
      eurToMgaRate = toNumber(latestRate.rate);
    }
  } catch {
    // Graceful fallback before DB initialization
  }

  return (
    <>
      <HeroSection departurePort={departurePort} arrivalPort={arrivalPort} />
      <HowItWorksSection />
      <PickupScheduleSection schedules={schedules} />
      <ServicesSection />
      <ContainerPreviewSection snapshot={snapshot} />
      <DestinationSection />
      <PricingSection tariffs={tariffs} eurToMgaRate={eurToMgaRate} />
      <FaqSection />
      <CtaSection />
    </>
  );
}
