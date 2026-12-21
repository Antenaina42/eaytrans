import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { parcelAdminUpdateSchema } from "@/lib/validations/parcel";
import { calculateVolumeM3, serializePrisma, toNumber } from "@/lib/utils";
import { createNotification } from "@/lib/notifications";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const { id } = await context.params;
  const staff = isStaffRole(user.role);

  if (staff && !hasPermission(user.role, "parcels:read", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const parcel = await prisma.parcel.findUnique({
    where: { id },
    include: {
      clientProfile: {
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
        },
      },
      photos: { orderBy: { createdAt: "desc" } },
      statusHistory: { orderBy: { createdAt: "desc" } },
      pickupRequest: {
        include: {
          assignments: {
            include: { agent: { select: { firstName: true, lastName: true, phone: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
      },
      warehouseReception: {
        include: {
          warehouse: true,
          location: true,
          agent: { select: { firstName: true, lastName: true } },
          photos: true,
        },
      },
      containerParcel: {
        include: {
          container: {
            include: { shipment: { include: { timeline: { orderBy: { createdAt: "desc" } } } } },
          },
        },
      },
    },
  });

  if (!parcel) {
    return Response.json({ error: "Colis introuvable" }, { status: 404 });
  }

  if (!staff && parcel.clientProfileId !== user.clientProfileId) {
    return Response.json({ error: "Accès non autorisé à ce colis" }, { status: 403 });
  }

  return Response.json(serializePrisma(parcel));
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  if (!isStaffRole(user.role) || !hasPermission(user.role, "parcels:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const { id } = await context.params;

  try {
    const body = await request.json();
    const parsed = parcelAdminUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Données invalides" },
        { status: 400 }
      );
    }

    const existing = await prisma.parcel.findUnique({
      where: { id },
      include: {
        clientProfile: { select: { userId: true } },
        containerParcel: { include: { container: true } },
      },
    });

    if (!existing) {
      return Response.json({ error: "Colis introuvable" }, { status: 404 });
    }

    const nextL = parsed.data.actualLengthCm ?? toNumber(existing.actualLengthCm ?? existing.lengthCm);
    const nextW = parsed.data.actualWidthCm ?? toNumber(existing.actualWidthCm ?? existing.widthCm);
    const nextH = parsed.data.actualHeightCm ?? toNumber(existing.actualHeightCm ?? existing.heightCm);
    const nextWeight =
      parsed.data.actualWeightKg ?? toNumber(existing.actualWeightKg ?? existing.weightKg);

    const hasNewDim =
      parsed.data.actualLengthCm !== undefined ||
      parsed.data.actualWidthCm !== undefined ||
      parsed.data.actualHeightCm !== undefined;

    const nextVol = hasNewDim
      ? calculateVolumeM3(nextL, nextW, nextH)
      : toNumber(existing.actualVolumeM3 ?? existing.volumeM3);

    const updated = await prisma.$transaction(async (tx) => {
      const p = await tx.parcel.update({
        where: { id },
        data: {
          ...(parsed.data.actualLengthCm !== undefined && { actualLengthCm: nextL }),
          ...(parsed.data.actualWidthCm !== undefined && { actualWidthCm: nextW }),
          ...(parsed.data.actualHeightCm !== undefined && { actualHeightCm: nextH }),
          ...(hasNewDim && { actualVolumeM3: nextVol }),
          ...(parsed.data.actualWeightKg !== undefined && { actualWeightKg: nextWeight }),
          ...(parsed.data.status !== undefined && { status: parsed.data.status }),
          ...(parsed.data.comment !== undefined && { comment: parsed.data.comment }),
        },
      });

      if (parsed.data.photoUrl) {
        await tx.parcelPhoto.create({
          data: {
            parcelId: id,
            url: parsed.data.photoUrl,
            caption: "Photo ajoutée par l'administration",
            isAdmin: true,
          },
        });
      }

      if (parsed.data.status && parsed.data.status !== existing.status) {
        await tx.parcelStatusHistory.create({
          data: {
            parcelId: id,
            status: parsed.data.status,
            comment: parsed.data.comment || "Mise à jour effectuée par l'équipe.",
            agentId: user.id,
            agentName: `${user.firstName} ${user.lastName}`,
          },
        });
      }

      // If assigned to an unlocked container and dimensions/weight changed, keep container totals synced
      if (
        existing.containerParcel &&
        !existing.containerParcel.container.isLocked &&
        (hasNewDim || parsed.data.actualWeightKg !== undefined)
      ) {
        await tx.containerParcel.update({
          where: { id: existing.containerParcel.id },
          data: {
            volumeM3: nextVol,
            weightKg: nextWeight,
          },
        });

        const allAssigned = await tx.containerParcel.findMany({
          where: { containerId: existing.containerParcel.containerId },
        });
        const totalVol = allAssigned.reduce((s, cp) => s + toNumber(cp.volumeM3), 0);
        const totalWeight = allAssigned.reduce((s, cp) => s + toNumber(cp.weightKg), 0);
        await tx.container.update({
          where: { id: existing.containerParcel.containerId },
          data: {
            usedVolumeM3: Number(totalVol.toFixed(6)),
            usedWeightKg: Number(totalWeight.toFixed(3)),
          },
        });
      }

      return p;
    });

    if (parsed.data.status && parsed.data.status !== existing.status) {
      await createNotification({
        userId: existing.clientProfile.userId,
        type: "PARCEL_UPDATE",
        title: `Mise à jour colis ${existing.reference}`,
        message: parsed.data.comment || `Votre colis est désormais au statut : ${parsed.data.status}.`,
        link: `/client/colis/${id}`,
      });
    }

    const meta = extractRequestMeta(request);
    await logActivity({
      userId: user.id,
      action: "UPDATE_PARCEL",
      entity: "Parcel",
      entityId: id,
      details: { reference: existing.reference, status: parsed.data.status },
      ...meta,
    });

    return Response.json(serializePrisma(updated));
  } catch (err) {
    console.error("Update parcel error:", err);
    return Response.json({ error: "Erreur lors de la mise à jour" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const { id } = await context.params;
  const staff = isStaffRole(user.role);

  const existing = await prisma.parcel.findUnique({
    where: { id },
    include: { containerParcel: true },
  });
  if (!existing) {
    return Response.json({ error: "Colis introuvable" }, { status: 404 });
  }

  if (!staff && existing.clientProfileId !== user.clientProfileId) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }

  if (!staff && !["DECLARED", "PENDING_VALIDATION", "ACCEPTED"].includes(existing.status)) {
    return Response.json(
      { error: "Ce colis ne peut plus être annulé après prise en charge." },
      { status: 400 }
    );
  }

  if (existing.containerParcel) {
    return Response.json(
      { error: "Retirez d'abord ce colis du conteneur avant annulation." },
      { status: 400 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const p = await tx.parcel.update({
      where: { id },
      data: { status: "CANCELLED" },
    });
    await tx.parcelStatusHistory.create({
      data: {
        parcelId: id,
        status: "CANCELLED",
        comment: staff ? "Annulé par l'administration." : "Annulé par le client.",
        agentId: user.id,
        agentName: `${user.firstName} ${user.lastName}`,
      },
    });
    return p;
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "CANCEL_PARCEL",
    entity: "Parcel",
    entityId: id,
    details: { reference: existing.reference },
    ...meta,
  });

  return Response.json(serializePrisma(updated));
}
