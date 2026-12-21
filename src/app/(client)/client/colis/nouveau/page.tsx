import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCompanySettingsSafe } from "@/lib/company-settings";
import { getCurrentUser } from "@/lib/auth";
import { toNumber } from "@/lib/utils";
import { listPickupSchedulesSafe } from "@/lib/pickup-schedules";
import { NewParcelForm } from "@/components/client/new-parcel-form";

export const dynamic = "force-dynamic";

export default async function ClientNouveauColisPage({
  searchParams,
}: {
  searchParams: Promise<{ scheduleId?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !user.clientProfileId) {
    redirect("/connexion");
  }

  const { scheduleId } = await searchParams;

  const [dbUser, settings, warehouse, defaultTariff, pickupSchedules] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: user.id },
        include: { clientProfile: true },
      }),
      getCompanySettingsSafe(),
      prisma.warehouse.findFirst({ where: { isActive: true } }),
      prisma.tariff.findFirst({
        where: { isActive: true },
        orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
      }),
      listPickupSchedulesSafe({ publicOnly: true }),
    ]);

  const warehouseInfo = {
    name: warehouse?.name || settings?.companyName || "Entrepôt EAY Trans France",
    address:
      settings?.warehouseAddress ||
      (warehouse
        ? `${warehouse.address}, ${warehouse.postalCode} ${warehouse.city}, ${warehouse.country}`
        : "18 Avenue des Docks Maritimes, 95500 Gonesse, France"),
    openingHours:
      settings?.warehouseOpeningHours ||
      warehouse?.openingHours ||
      "Lun - Ven : 08h30 - 18h00 | Sam : 09h00 - 13h00",
    instructions:
      settings?.dropOffInstructions ||
      warehouse?.instructions ||
      "Présentez votre référence colis à l'accueil réception.",
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2B5B]">
          Déclarer un nouveau colis
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Renseignez les caractéristiques de votre envoi pour obtenir immédiatement votre référence de suivi et planifier l&apos;enlèvement ou le dépôt.
        </p>
      </div>

      <NewParcelForm
        defaultContactName={`${dbUser?.firstName || ""} ${dbUser?.lastName || ""}`.trim()}
        defaultContactPhone={dbUser?.phone || ""}
        defaultAddress={dbUser?.clientProfile?.address || ""}
        defaultPostalCode={dbUser?.clientProfile?.postalCode || ""}
        defaultCity={dbUser?.clientProfile?.city || ""}
        warehouseInfo={warehouseInfo}
        pickupSchedules={pickupSchedules.map((s) => ({
          id: s.id,
          title: s.title,
          city: s.city,
          postalCode: s.postalCode,
          meetingPoint: s.meetingPoint,
          collectionDate: s.collectionDate.toISOString(),
          collectionEndDate: s.collectionEndDate ? s.collectionEndDate.toISOString() : null,
          startTime: s.startTime,
          endTime: s.endTime,
        }))}
        preselectedScheduleId={scheduleId || null}
        defaultTariff={
          defaultTariff
            ? {
                name: defaultTariff.name,
                pricePerKg:
                  defaultTariff.pricePerKg !== null
                    ? toNumber(defaultTariff.pricePerKg)
                    : null,
                pricePerM3:
                  defaultTariff.pricePerM3 !== null
                    ? toNumber(defaultTariff.pricePerM3)
                    : null,
                pickupFee:
                  defaultTariff.pickupFee !== null
                    ? toNumber(defaultTariff.pickupFee)
                    : null,
                minimumCharge:
                  defaultTariff.minimumCharge !== null
                    ? toNumber(defaultTariff.minimumCharge)
                    : null,
                billingBasis: defaultTariff.billingBasis,
              }
            : null
        }
      />
    </div>
  );
}
