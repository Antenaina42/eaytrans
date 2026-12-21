import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { computeContainerMetrics } from "@/lib/logistics";
import { serializePrisma } from "@/lib/utils";
import { AdminContainersClient } from "@/components/admin/admin-containers-client";

export const metadata = {
  title: "Conteneurs Maritimes | Exportation Plateforme",
};

export default async function AdminContainersPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }

  const [containers, templates] = await Promise.all([
    prisma.container.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        shipment: true,
        _count: { select: { parcels: true } },
      },
    }),
    prisma.containerTemplate.findMany({
      where: { isActive: true },
      orderBy: { capacityM3: "asc" },
    }),
  ]);

  const enriched = containers.map((c) => {
    const metrics = computeContainerMetrics({
      capacityM3: c.capacityM3,
      maxWeightKg: c.maxWeightKg,
      usedVolumeM3: c.usedVolumeM3,
      usedWeightKg: c.usedWeightKg,
      parcelCount: c._count.parcels,
      alertThreshold50: c.alertThreshold50,
      alertThreshold75: c.alertThreshold75,
      alertThreshold90: c.alertThreshold90,
      alertThresholds: c.alertThresholds,
    });
    return {
      ...serializePrisma(c),
      metrics,
    };
  });

  return (
    <AdminContainersClient
      initialContainers={enriched}
      templates={serializePrisma(templates)}
    />
  );
}
