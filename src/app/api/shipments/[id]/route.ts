import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { shipmentUpdateSchema } from "@/lib/validations/container";
import { SHIPMENT_STATUS_META } from "@/lib/constants";
import { serializePrisma } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";
import type { ContainerStatus, ParcelStatus, ShipmentStatus } from "@/generated/prisma/enums";

function mapShipmentToContainerStatus(status: ShipmentStatus): ContainerStatus | null {
  switch (status) {
    case "READY_TO_SHIP":
      return "READY_TO_SHIP";
    case "SHIPPED":
      return "SHIPPED";
    case "IN_TRANSIT":
      return "IN_TRANSIT";
    case "ARRIVED_PORT":
    case "CUSTOMS":
    case "AVAILABLE_MADAGASCAR":
    case "DELIVERING":
      return "ARRIVED";
    case "COMPLETED":
      return "COMPLETED";
    default:
      return null;
  }
}

function mapShipmentToParcelStatus(status: ShipmentStatus): ParcelStatus | null {
  switch (status) {
    case "SHIPPED":
    case "IN_TRANSIT":
      return "IN_TRANSIT";
    case "ARRIVED_PORT":
    case "CUSTOMS":
      return "ARRIVED_MADAGASCAR";
    case "AVAILABLE_MADAGASCAR":
    case "DELIVERING":
      return "AVAILABLE_FOR_PICKUP";
    case "COMPLETED":
      return "DELIVERED";
    default:
      return null;
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "shipments:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = shipmentUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Données expédition invalides" },
      { status: 400 }
    );
  }

  const existing = await prisma.shipment.findUnique({
    where: { id },
    include: {
      container: {
        include: {
          parcels: {
            include: {
              parcel: {
                include: { clientProfile: { select: { userId: true } } },
              },
            },
          },
        },
      },
    },
  });

  if (!existing) {
    return Response.json({ error: "Expédition introuvable" }, { status: 404 });
  }

  const nextStatus = parsed.data.status;
  const statusLabel = SHIPMENT_STATUS_META[nextStatus]?.label ?? nextStatus;
  const nextContainerStatus = mapShipmentToContainerStatus(nextStatus);
  const nextParcelStatus = mapShipmentToParcelStatus(nextStatus);

  const updated = await prisma.$transaction(async (tx) => {
    const sh = await tx.shipment.update({
      where: { id },
      data: {
        status: nextStatus,
        ...(parsed.data.billOfLading !== undefined && { billOfLading: parsed.data.billOfLading }),
        ...(parsed.data.shippingCompany !== undefined && { shippingCompany: parsed.data.shippingCompany }),
        ...(parsed.data.departurePort !== undefined && { departurePort: parsed.data.departurePort }),
        ...(parsed.data.arrivalPort !== undefined && { arrivalPort: parsed.data.arrivalPort }),
        ...(parsed.data.plannedDepartureDate !== undefined && {
          plannedDepartureDate: parsed.data.plannedDepartureDate
            ? new Date(parsed.data.plannedDepartureDate)
            : null,
        }),
        ...(parsed.data.actualDepartureDate !== undefined && {
          actualDepartureDate: parsed.data.actualDepartureDate
            ? new Date(parsed.data.actualDepartureDate)
            : null,
        }),
        ...(parsed.data.plannedArrivalDate !== undefined && {
          plannedArrivalDate: parsed.data.plannedArrivalDate
            ? new Date(parsed.data.plannedArrivalDate)
            : null,
        }),
        ...(parsed.data.actualArrivalDate !== undefined && {
          actualArrivalDate: parsed.data.actualArrivalDate
            ? new Date(parsed.data.actualArrivalDate)
            : null,
        }),
      },
    });

    await tx.shipmentTimeline.create({
      data: {
        shipmentId: id,
        status: nextStatus,
        title: parsed.data.title?.trim() || statusLabel,
        description:
          parsed.data.description?.trim() ||
          `Statut de l'expédition ${existing.reference} actualisé vers « ${statusLabel} ».`,
        location:
          parsed.data.location?.trim() ||
          parsed.data.arrivalPort ||
          existing.arrivalPort ||
          "Madagascar",
      },
    });

    if (nextContainerStatus) {
      await tx.container.update({
        where: { id: existing.containerId },
        data: {
          status: nextContainerStatus,
          ...(nextStatus === "SHIPPED" && !existing.container.isLocked
            ? { isLocked: true, lockedAt: new Date(), lockedById: user.id }
            : {}),
          ...(parsed.data.actualDepartureDate
            ? { actualDepartureDate: new Date(parsed.data.actualDepartureDate) }
            : {}),
          ...(parsed.data.actualArrivalDate
            ? { actualArrivalDate: new Date(parsed.data.actualArrivalDate) }
            : {}),
        },
      });
    }

    if (nextParcelStatus && existing.container.parcels.length > 0) {
      const notifiedUsers = new Set<string>();
      for (const cp of existing.container.parcels) {
        if (cp.parcel.status !== nextParcelStatus) {
          await tx.parcel.update({
            where: { id: cp.parcelId },
            data: { status: nextParcelStatus },
          });
          await tx.parcelStatusHistory.create({
            data: {
              parcelId: cp.parcelId,
              status: nextParcelStatus,
              comment: `Expédition ${existing.reference} : ${parsed.data.title || statusLabel}`,
              agentId: user.id,
              agentName: `${user.firstName} ${user.lastName}`,
            },
          });
        }
        notifiedUsers.add(cp.parcel.clientProfile.userId);
      }

      for (const uid of notifiedUsers) {
        await tx.notification.create({
          data: {
            userId: uid,
            type: "SHIPMENT_UPDATE",
            title: `Expédition ${existing.reference} : ${statusLabel}`,
            message:
              parsed.data.description ||
              `Le conteneur ${existing.container.containerNumber} transportant vos colis est passé à l'étape « ${statusLabel} ».`,
            link: "/client/expeditions",
          },
        });
      }
    }

    return sh;
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "UPDATE_SHIPMENT",
    entity: "Shipment",
    entityId: id,
    details: { reference: existing.reference, status: nextStatus },
    ...meta,
  });

  return Response.json(serializePrisma(updated));
}
