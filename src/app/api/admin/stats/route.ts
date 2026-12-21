import prisma from "@/lib/prisma";
import { requireStaffPermission } from "@/lib/auth";
import { computeContainerMetrics } from "@/lib/logistics";
import { serializePrisma, toNumber } from "@/lib/utils";

export async function GET() {
  const { error } = await requireStaffPermission("dashboard:view");
  if (error) return error;

  const [
    clientsCount,
    parcels,
    containers,
    shipmentsCount,
    invoices,
    payments,
    recentLogs,
  ] = await Promise.all([
    prisma.clientProfile.count(),
    prisma.parcel.findMany({
      select: {
        id: true,
        status: true,
        volumeM3: true,
        actualVolumeM3: true,
        weightKg: true,
        actualWeightKg: true,
        createdAt: true,
      },
    }),
    prisma.container.findMany({
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { parcels: true } } },
    }),
    prisma.shipment.count(),
    prisma.invoice.findMany({ select: { total: true, status: true } }),
    prisma.payment.findMany({ select: { amount: true, paidAt: true } }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: {
        user: { select: { firstName: true, lastName: true, role: true } },
      },
    }),
  ]);

  const byStatus = new Map<string, number>();
  let totalStoredVolumeM3 = 0;
  let totalStoredWeightKg = 0;

  for (const p of parcels) {
    byStatus.set(p.status, (byStatus.get(p.status) ?? 0) + 1);
    if (
      ["RECEIVED_AT_WAREHOUSE", "IN_CONTROL", "STORED", "ASSIGNED_TO_CONTAINER"].includes(
        p.status
      )
    ) {
      totalStoredVolumeM3 += toNumber(p.actualVolumeM3 ?? p.volumeM3);
      totalStoredWeightKg += toNumber(p.actualWeightKg ?? p.weightKg);
    }
  }

  const activeContainer =
    containers.find((c) => ["CREATED", "LOADING", "FULL"].includes(c.status)) ??
    containers[0] ??
    null;

  const activeContainerMetrics = activeContainer
    ? computeContainerMetrics({
        capacityM3: activeContainer.capacityM3,
        maxWeightKg: activeContainer.maxWeightKg,
        usedVolumeM3: activeContainer.usedVolumeM3,
        usedWeightKg: activeContainer.usedWeightKg,
        parcelCount: activeContainer._count.parcels,
        alertThreshold50: activeContainer.alertThreshold50,
        alertThreshold75: activeContainer.alertThreshold75,
        alertThreshold90: activeContainer.alertThreshold90,
        alertThresholds: activeContainer.alertThresholds,
      })
    : null;

  const totalRevenueEur = payments.reduce((s, p) => s + toNumber(p.amount), 0);
  const totalInvoicedEur = invoices
    .filter((i) => i.status !== "CANCELLED")
    .reduce((s, i) => s + toNumber(i.total), 0);

  return Response.json(
    serializePrisma({
      kpis: {
        clientsCount,
        totalParcels: parcels.length,
        pendingValidation:
          (byStatus.get("DECLARED") ?? 0) + (byStatus.get("PENDING_VALIDATION") ?? 0),
        accepted: byStatus.get("ACCEPTED") ?? 0,
        receivedAtWarehouse:
          (byStatus.get("RECEIVED_AT_WAREHOUSE") ?? 0) +
          (byStatus.get("IN_CONTROL") ?? 0) +
          (byStatus.get("STORED") ?? 0),
        inTransit: byStatus.get("IN_TRANSIT") ?? 0,
        delivered: byStatus.get("DELIVERED") ?? 0,
        shipmentsCount,
        containersCount: containers.length,
        totalStoredVolumeM3: Number(totalStoredVolumeM3.toFixed(3)),
        totalStoredWeightKg: Number(totalStoredWeightKg.toFixed(1)),
        totalRevenueEur: Number(totalRevenueEur.toFixed(2)),
        totalInvoicedEur: Number(totalInvoicedEur.toFixed(2)),
      },
      activeContainer: activeContainer
        ? {
            id: activeContainer.id,
            containerNumber: activeContainer.containerNumber,
            status: activeContainer.status,
            metrics: activeContainerMetrics,
          }
        : null,
      statusBreakdown: Array.from(byStatus.entries()).map(([status, count]) => ({
        status,
        count,
      })),
      recentLogs,
    })
  );
}
