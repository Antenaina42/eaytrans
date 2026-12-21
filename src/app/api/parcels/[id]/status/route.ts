import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { ParcelStatus } from "@/generated/prisma/enums";
import { PARCEL_STATUS_META } from "@/lib/constants";
import { serializePrisma } from "@/lib/utils";
import { createNotification } from "@/lib/notifications";
import { extractRequestMeta, logActivity } from "@/lib/audit";

const statusSchema = z.object({
  status: z.nativeEnum(ParcelStatus),
  comment: z.string().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  if (
    !isStaffRole(user.role) ||
    (!hasPermission(user.role, "parcels:write", user.permissions) &&
      !hasPermission(user.role, "parcels:validate", user.permissions))
  ) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Statut invalide" }, { status: 400 });
  }

  const parcel = await prisma.parcel.findUnique({
    where: { id },
    include: {
      clientProfile: { select: { userId: true } },
      pickupRequest: { select: { id: true } },
    },
  });
  if (!parcel) {
    return Response.json({ error: "Colis introuvable" }, { status: 404 });
  }

  const nextStatus = parsed.data.status;
  const statusLabel = PARCEL_STATUS_META[nextStatus]?.label ?? nextStatus;
  const comment = parsed.data.comment?.trim() || `Statut mis à jour : ${statusLabel}`;

  const updated = await prisma.$transaction(async (tx) => {
    const p = await tx.parcel.update({
      where: { id },
      data: { status: nextStatus },
    });

    await tx.parcelStatusHistory.create({
      data: {
        parcelId: id,
        status: nextStatus,
        comment,
        agentId: user.id,
        agentName: `${user.firstName} ${user.lastName}`,
      },
    });

    if (parcel.pickupRequest) {
      if (nextStatus === "PICKUP_SCHEDULED") {
        await tx.pickupRequest.update({
          where: { id: parcel.pickupRequest.id },
          data: { status: "SCHEDULED" },
        });
      } else if (nextStatus === "PICKED_UP") {
        await tx.pickupRequest.update({
          where: { id: parcel.pickupRequest.id },
          data: { status: "COMPLETED" },
        });
      } else if (nextStatus === "CANCELLED" || nextStatus === "REFUSED") {
        await tx.pickupRequest.update({
          where: { id: parcel.pickupRequest.id },
          data: { status: "CANCELLED" },
        });
      }
    }

    return p;
  });

  await createNotification({
    userId: parcel.clientProfile.userId,
    type: nextStatus === "REFUSED" ? "WARNING" : "PARCEL_UPDATE",
    title: `Colis ${parcel.reference} : ${statusLabel}`,
    message: comment,
    link: `/client/colis/${id}`,
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "CHANGE_PARCEL_STATUS",
    entity: "Parcel",
    entityId: id,
    details: { reference: parcel.reference, from: parcel.status, to: nextStatus },
    ...meta,
  });

  return Response.json(serializePrisma(updated));
}
