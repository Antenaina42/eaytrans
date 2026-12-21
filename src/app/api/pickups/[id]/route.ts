import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { PickupStatus, ParcelStatus } from "@/generated/prisma/enums";
import { PICKUP_STATUS_META } from "@/lib/constants";
import { serializePrisma } from "@/lib/utils";
import { createNotification } from "@/lib/notifications";
import { extractRequestMeta, logActivity } from "@/lib/audit";

const pickupPatchSchema = z.object({
  status: z.nativeEnum(PickupStatus),
  agentId: z.string().optional().nullable(),
  scheduledDate: z.string().optional().nullable(),
  scheduledSlot: z.string().optional().nullable(),
  comment: z.string().optional().nullable(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  if (!isStaffRole(user.role) || !hasPermission(user.role, "pickups:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = pickupPatchSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Données collecte invalides" }, { status: 400 });
  }

  const existing = await prisma.pickupRequest.findUnique({
    where: { id },
    include: {
      parcel: { include: { clientProfile: { select: { userId: true } } } },
    },
  });
  if (!existing) {
    return Response.json({ error: "Demande d'enlèvement introuvable" }, { status: 404 });
  }

  const nextStatus = parsed.data.status;
  const mappedParcelStatus: ParcelStatus | null =
    nextStatus === "SCHEDULED"
      ? "PICKUP_SCHEDULED"
      : nextStatus === "COMPLETED"
      ? "PICKED_UP"
      : nextStatus === "REQUESTED"
      ? "AWAITING_PICKUP"
      : null;

  const updated = await prisma.$transaction(async (tx) => {
    const pr = await tx.pickupRequest.update({
      where: { id },
      data: {
        status: nextStatus,
        ...(parsed.data.scheduledDate
          ? { preferredDate: new Date(parsed.data.scheduledDate) }
          : {}),
        ...(parsed.data.scheduledSlot ? { preferredSlot: parsed.data.scheduledSlot } : {}),
      },
    });

    if (parsed.data.agentId) {
      await tx.pickupAssignment.create({
        data: {
          pickupRequestId: id,
          agentId: parsed.data.agentId,
          scheduledDate: parsed.data.scheduledDate
            ? new Date(parsed.data.scheduledDate)
            : existing.preferredDate,
          scheduledSlot: parsed.data.scheduledSlot || existing.preferredSlot,
          status: nextStatus,
          completedAt: nextStatus === "COMPLETED" ? new Date() : null,
          comment: parsed.data.comment || null,
        },
      });
    }

    if (
      mappedParcelStatus &&
      !["RECEIVED_AT_WAREHOUSE", "IN_CONTROL", "STORED", "ASSIGNED_TO_CONTAINER", "IN_TRANSIT", "ARRIVED_MADAGASCAR", "AVAILABLE_FOR_PICKUP", "DELIVERED"].includes(
        existing.parcel.status
      )
    ) {
      await tx.parcel.update({
        where: { id: existing.parcelId },
        data: { status: mappedParcelStatus },
      });
      await tx.parcelStatusHistory.create({
        data: {
          parcelId: existing.parcelId,
          status: mappedParcelStatus,
          comment:
            parsed.data.comment ||
            `Collecte mise à jour : ${PICKUP_STATUS_META[nextStatus].label}`,
          agentId: user.id,
          agentName: `${user.firstName} ${user.lastName}`,
        },
      });
    }

    return pr;
  });

  await createNotification({
    userId: existing.parcel.clientProfile.userId,
    type: nextStatus === "FAILED" ? "WARNING" : "PARCEL_UPDATE",
    title: `Collecte ${existing.parcel.reference} : ${PICKUP_STATUS_META[nextStatus].label}`,
    message:
      parsed.data.comment ||
      `Votre enlèvement à ${existing.city} est passé au statut « ${PICKUP_STATUS_META[nextStatus].label} ».`,
    link: `/client/collectes`,
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "UPDATE_PICKUP",
    entity: "PickupRequest",
    entityId: id,
    details: { parcelRef: existing.parcel.reference, status: nextStatus },
    ...meta,
  });

  return Response.json(serializePrisma(updated));
}
