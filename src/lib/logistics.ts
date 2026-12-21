import prisma from "@/lib/prisma";
import { ELIGIBLE_FOR_CONTAINER_STATUSES } from "@/lib/constants";
import { calculateVolumeM3, toNumber } from "@/lib/utils";
import type { ContainerFillMetrics } from "@/types";
import type { Parcel, ReceptionMode, Tariff } from "@/generated/prisma/client";
import {
  parseAlertThresholds,
  computeContainerMetrics,
  getEffectiveParcelMetrics,
  isParcelEligibleForContainer,
} from "@/lib/metrics";
export {
  parseAlertThresholds,
  computeContainerMetrics,
  getEffectiveParcelMetrics,
  isParcelEligibleForContainer,
};

export function estimateParcelPrice(params: {
  weightKg: number;
  volumeM3: number;
  receptionMode: ReceptionMode;
  tariff: Tariff | null;
  eurToMgaRate?: number | null;
}) {
  const { weightKg, volumeM3, receptionMode, tariff, eurToMgaRate } = params;
  if (!tariff) {
    return null;
  }

  const pricePerKg = toNumber(tariff.pricePerKg, 0);
  const pricePerM3 = toNumber(tariff.pricePerM3, 0);
  const pickupFee =
    receptionMode === "HOME_PICKUP" ? toNumber(tariff.pickupFee, 0) : 0;
  const extraFee = toNumber(tariff.extraFee, 0);
  const minimumCharge = toNumber(tariff.minimumCharge, 0);
  const discountPercent = toNumber(tariff.discountPercent, 0);

  const weightCost = weightKg * pricePerKg;
  const volumeCost = volumeM3 * pricePerM3;

  let baseFreight = volumeCost;
  if (tariff.billingBasis === "WEIGHT") {
    baseFreight = weightCost;
  } else if (tariff.billingBasis === "MAX") {
    baseFreight = Math.max(weightCost, volumeCost);
  }

  baseFreight = Math.max(baseFreight, minimumCharge);
  const subtotalBeforeDiscount = baseFreight + pickupFee + extraFee;
  const discountAmount = (subtotalBeforeDiscount * discountPercent) / 100;
  const totalEur = Number((subtotalBeforeDiscount - discountAmount).toFixed(2));
  const totalMga = eurToMgaRate
    ? Math.round(totalEur * eurToMgaRate)
    : null;

  return {
    tariffName: tariff.name,
    billingBasis: tariff.billingBasis,
    currency: tariff.currency,
    baseFreight: Number(baseFreight.toFixed(2)),
    pickupFee: Number(pickupFee.toFixed(2)),
    extraFee: Number(extraFee.toFixed(2)),
    discountAmount: Number(discountAmount.toFixed(2)),
    totalEur,
    totalMga,
    eurToMgaRate: eurToMgaRate ?? null,
  };
}

/**
 * Affecte atomiquement plusieurs colis à un conteneur dans une transaction PostgreSQL
 * avec verrouillage exclusif de la ligne conteneur pour empêcher tout dépassement simultané.
 */
export async function assignParcelsToContainerAtomic(params: {
  containerId: string;
  parcelIds: string[];
  agentId: string;
  agentName: string;
}) {
  const { containerId, parcelIds, agentId, agentName } = params;
  const uniqueIds = Array.from(new Set(parcelIds));
  if (uniqueIds.length === 0) {
    throw new Error("Aucun colis sélectionné pour l'affectation.");
  }

  return prisma.$transaction(async (tx) => {
    // Verrouillage pessimiste sur le conteneur
    await tx.$queryRaw`SELECT id FROM containers WHERE id = ${containerId} FOR UPDATE`;

    const container = await tx.container.findUnique({
      where: { id: containerId },
      include: {
        parcels: true,
      },
    });

    if (!container) {
      throw new Error("Conteneur introuvable.");
    }
    if (container.isLocked || ["LOCKED", "READY_TO_SHIP", "SHIPPED", "IN_TRANSIT", "ARRIVED", "COMPLETED"].includes(container.status)) {
      throw new Error("Ce conteneur est clôturé et verrouillé. Aucune affectation possible.");
    }

    const parcels = await tx.parcel.findMany({
      where: { id: { in: uniqueIds } },
      include: {
        warehouseReception: { select: { id: true } },
        containerParcel: { select: { id: true, containerId: true } },
        clientProfile: { select: { userId: true } },
      },
    });

    if (parcels.length !== uniqueIds.length) {
      throw new Error("Un ou plusieurs colis sélectionnés sont introuvables.");
    }

    let addVolume = 0;
    let addWeight = 0;
    const prepared: {
      parcelId: string;
      reference: string;
      userId: string;
      volumeM3: number;
      weightKg: number;
    }[] = [];

    for (const p of parcels) {
      const check = isParcelEligibleForContainer({
        status: p.status,
        hasReception: Boolean(p.warehouseReception),
        isAlreadyAssigned: Boolean(p.containerParcel),
      });
      if (!check.ok) {
        throw new Error(`Colis ${p.reference} : ${check.reason}`);
      }
      const metrics = getEffectiveParcelMetrics(p);
      if (metrics.volumeM3 <= 0 || metrics.weightKg <= 0) {
        throw new Error(
          `Colis ${p.reference} : le volume et le poids mesurés doivent être strictement positifs.`
        );
      }
      addVolume += metrics.volumeM3;
      addWeight += metrics.weightKg;
      prepared.push({
        parcelId: p.id,
        reference: p.reference,
        userId: p.clientProfile.userId,
        volumeM3: metrics.volumeM3,
        weightKg: metrics.weightKg,
      });
    }

    const currentVolume = container.parcels.reduce(
      (sum, cp) => sum + toNumber(cp.volumeM3, 0),
      0
    );
    const currentWeight = container.parcels.reduce(
      (sum, cp) => sum + toNumber(cp.weightKg, 0),
      0
    );

    const newVolume = Number((currentVolume + addVolume).toFixed(6));
    const newWeight = Number((currentWeight + addWeight).toFixed(3));
    const capacityM3 = toNumber(container.capacityM3, 0);
    const maxWeightKg = toNumber(container.maxWeightKg, 0);

    if (newVolume > capacityM3) {
      throw new Error(
        `Capacité volumétrique dépassée : ${newVolume.toFixed(3)} m³ requis pour une capacité de ${capacityM3.toFixed(2)} m³.`
      );
    }
    if (newWeight > maxWeightKg) {
      throw new Error(
        `Charge utile maximale dépassée : ${newWeight.toFixed(1)} kg requis pour une limite de ${maxWeightKg.toFixed(0)} kg.`
      );
    }

    for (const item of prepared) {
      await tx.containerParcel.create({
        data: {
          containerId,
          parcelId: item.parcelId,
          assignedById: agentId,
          volumeM3: item.volumeM3,
          weightKg: item.weightKg,
        },
      });

      await tx.parcel.update({
        where: { id: item.parcelId },
        data: { status: "ASSIGNED_TO_CONTAINER" },
      });

      await tx.parcelStatusHistory.create({
        data: {
          parcelId: item.parcelId,
          status: "ASSIGNED_TO_CONTAINER",
          comment: `Affecté au conteneur ${container.containerNumber}`,
          agentId,
          agentName,
        },
      });

      await tx.notification.create({
        data: {
          userId: item.userId,
          type: "PARCEL_UPDATE",
          title: "Colis affecté à un conteneur",
          message: `Votre colis ${item.reference} a été chargé dans le conteneur ${container.containerNumber}.`,
          link: `/client/colis/${item.parcelId}`,
        },
      });
    }

    const isFull = newVolume >= capacityM3 * 0.995 || newWeight >= maxWeightKg * 0.995;
    const nextStatus = isFull ? "FULL" : "LOADING";

    const updatedContainer = await tx.container.update({
      where: { id: containerId },
      data: {
        usedVolumeM3: newVolume,
        usedWeightKg: newWeight,
        status: nextStatus,
      },
      include: {
        parcels: true,
      },
    });

    await tx.activityLog.create({
      data: {
        userId: agentId,
        action: "ASSIGN_PARCELS",
        entity: "Container",
        entityId: containerId,
        details: {
          containerNumber: container.containerNumber,
          parcelRefs: prepared.map((p) => p.reference),
          newVolume,
          newWeight,
        },
      },
    });

    return updatedContainer;
  });
}

/**
 * Retire un colis d'un conteneur non verrouillé et recalcule le remplissage atomiquement.
 */
export async function removeParcelFromContainerAtomic(params: {
  containerId: string;
  parcelId: string;
  agentId: string;
  agentName: string;
}) {
  const { containerId, parcelId, agentId, agentName } = params;

  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM containers WHERE id = ${containerId} FOR UPDATE`;

    const container = await tx.container.findUnique({
      where: { id: containerId },
      include: { parcels: true },
    });

    if (!container) throw new Error("Conteneur introuvable.");
    if (container.isLocked || ["LOCKED", "READY_TO_SHIP", "SHIPPED", "IN_TRANSIT", "ARRIVED", "COMPLETED"].includes(container.status)) {
      throw new Error("Impossible de retirer un colis d'un conteneur verrouillé.");
    }

    const assignment = container.parcels.find((cp) => cp.parcelId === parcelId);
    if (!assignment) {
      throw new Error("Ce colis n'est pas présent dans ce conteneur.");
    }

    await tx.containerParcel.delete({
      where: { id: assignment.id },
    });

    const parcel = await tx.parcel.update({
      where: { id: parcelId },
      data: { status: "STORED" },
    });

    await tx.parcelStatusHistory.create({
      data: {
        parcelId,
        status: "STORED",
        comment: `Retiré du conteneur ${container.containerNumber} avant clôture`,
        agentId,
        agentName,
      },
    });

    const remaining = container.parcels.filter((cp) => cp.parcelId !== parcelId);
    const newVolume = Number(
      remaining.reduce((s, cp) => s + toNumber(cp.volumeM3, 0), 0).toFixed(6)
    );
    const newWeight = Number(
      remaining.reduce((s, cp) => s + toNumber(cp.weightKg, 0), 0).toFixed(3)
    );

    const nextStatus = remaining.length === 0 ? "CREATED" : "LOADING";

    const updated = await tx.container.update({
      where: { id: containerId },
      data: {
        usedVolumeM3: newVolume,
        usedWeightKg: newWeight,
        status: nextStatus,
      },
    });

    await tx.activityLog.create({
      data: {
        userId: agentId,
        action: "REMOVE_PARCEL",
        entity: "Container",
        entityId: containerId,
        details: {
          containerNumber: container.containerNumber,
          parcelRef: parcel.reference,
          newVolume,
          newWeight,
        },
      },
    });

    return updated;
  });
}
