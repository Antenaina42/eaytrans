import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { containerUpdateSchema } from "@/lib/validations/container";
import { computeContainerMetrics } from "@/lib/logistics";
import { ELIGIBLE_FOR_CONTAINER_STATUSES } from "@/lib/constants";
import { serializePrisma } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "containers:read", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const { id } = await context.params;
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
    return Response.json({ error: "Conteneur introuvable" }, { status: 404 });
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

  return Response.json({
    container: {
      ...serializePrisma(container),
      metrics,
    },
    eligibleParcels: serializePrisma(eligibleParcels),
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();

  const existing = await prisma.container.findUnique({
    where: { id },
    include: { parcels: true, shipment: true },
  });
  if (!existing) {
    return Response.json({ error: "Conteneur introuvable" }, { status: 404 });
  }

  // Handle explicit lock/unlock actions
  if (body.action === "LOCK" || body.action === "UNLOCK") {
    if (!hasPermission(user.role, "containers:lock", user.permissions)) {
      return Response.json({ error: "Permission de clôture manquante" }, { status: 403 });
    }
    const locking = body.action === "LOCK";
    const updated = await prisma.container.update({
      where: { id },
      data: {
        isLocked: locking,
        lockedAt: locking ? new Date() : null,
        lockedById: locking ? user.id : null,
        status: locking
          ? "LOCKED"
          : existing.parcels.length > 0
          ? "LOADING"
          : "CREATED",
      },
    });

    const meta = extractRequestMeta(request);
    await logActivity({
      userId: user.id,
      action: locking ? "LOCK_CONTAINER" : "UNLOCK_CONTAINER",
      entity: "Container",
      entityId: id,
      details: { containerNumber: existing.containerNumber },
      ...meta,
    });

    return Response.json(serializePrisma(updated));
  }

  if (!hasPermission(user.role, "containers:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const parsed = containerUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Données invalides" },
      { status: 400 }
    );
  }

  const updated = await prisma.container.update({
    where: { id },
    data: {
      ...(parsed.data.capacityM3 !== undefined && { capacityM3: parsed.data.capacityM3 }),
      ...(parsed.data.maxWeightKg !== undefined && { maxWeightKg: parsed.data.maxWeightKg }),
      ...(parsed.data.departurePort !== undefined && { departurePort: parsed.data.departurePort }),
      ...(parsed.data.arrivalPort !== undefined && { arrivalPort: parsed.data.arrivalPort }),
      ...(parsed.data.shippingCompany !== undefined && { shippingCompany: parsed.data.shippingCompany }),
      ...(parsed.data.bookingReference !== undefined && { bookingReference: parsed.data.bookingReference }),
      ...(parsed.data.status !== undefined && { status: parsed.data.status }),
      ...(parsed.data.plannedDepartureDate !== undefined && {
        plannedDepartureDate: parsed.data.plannedDepartureDate
          ? new Date(parsed.data.plannedDepartureDate)
          : null,
      }),
      ...(parsed.data.plannedArrivalDate !== undefined && {
        plannedArrivalDate: parsed.data.plannedArrivalDate
          ? new Date(parsed.data.plannedArrivalDate)
          : null,
      }),
      ...(parsed.data.alertThreshold50 !== undefined && { alertThreshold50: parsed.data.alertThreshold50 }),
      ...(parsed.data.alertThreshold75 !== undefined && { alertThreshold75: parsed.data.alertThreshold75 }),
      ...(parsed.data.alertThreshold90 !== undefined && { alertThreshold90: parsed.data.alertThreshold90 }),
    },
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "UPDATE_CONTAINER",
    entity: "Container",
    entityId: id,
    details: { containerNumber: existing.containerNumber },
    ...meta,
  });

  return Response.json(serializePrisma(updated));
}
