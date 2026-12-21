import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { computeContainerMetrics } from "@/lib/logistics";
import { ELIGIBLE_FOR_CONTAINER_STATUSES } from "@/lib/constants";
import { serializePrisma } from "@/lib/utils";
import { AdminContainerDetailClient } from "@/components/admin/admin-container-detail-client";

export const metadata = {
  title: "Détail Conteneur & Empotage 3D | Exportation Plateforme",
};

export default async function AdminContainerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }

  const { id } = await params;

  const [container, eligibleParcels] = await Promise.all([
    prisma.container.findUnique({
      where: { id },
      include: {
        lockedBy: { select: { firstName: true, lastName: true } },
        shipment: {
          include: { timeline: { orderBy: { createdAt: "desc" } } },
        },
        parcels: {
          orderBy: { assignedAt: "desc" },
          include: {
            parcel: {
              include: {
                clientProfile: {
                  include: {
                    user: { select: { firstName: true, lastName: true, email: true } },
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.parcel.findMany({
      where: {
        containerParcel: null,
        OR: [
          { status: { in: ELIGIBLE_FOR_CONTAINER_STATUSES } },
          { warehouseReception: { isNot: null }, status: { notIn: ["REFUSED", "CANCELLED"] } },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: {
        clientProfile: {
          include: {
            user: { select: { firstName: true, lastName: true } },
          },
        },
      },
    }),
  ]);

  if (!container) {
    notFound();
  }

  const metrics = computeContainerMetrics({
    capacityM3: container.capacityM3,
    maxWeightKg: container.maxWeightKg,
    usedVolumeM3: container.usedVolumeM3,
    usedWeightKg: container.usedWeightKg,
    parcelCount: container.parcels.length,
    alertThreshold50: container.alertThreshold50,
    alertThreshold75: container.alertThreshold75,
    alertThreshold90: container.alertThreshold90,
    alertThresholds: container.alertThresholds,
  });

  const enrichedContainer = {
    ...serializePrisma(container),
    metrics,
  };

  return (
    <AdminContainerDetailClient
      initialContainer={enrichedContainer}
      initialEligibleParcels={serializePrisma(eligibleParcels)}
    />
  );
}
