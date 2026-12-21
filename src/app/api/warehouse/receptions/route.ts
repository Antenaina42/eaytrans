import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { calculateVolumeM3, serializePrisma } from "@/lib/utils";
import { createNotification } from "@/lib/notifications";
import { extractRequestMeta, logActivity } from "@/lib/audit";

const receptionCreateSchema = z.object({
  parcelId: z.string().min(1, "Colis requis"),
  warehouseId: z.string().min(1, "Entrepôt requis"),
  locationId: z.string().optional().nullable(),
  measuredLengthCm: z.coerce.number().positive("Longueur réelle requise"),
  measuredWidthCm: z.coerce.number().positive("Largeur réelle requise"),
  measuredHeightCm: z.coerce.number().positive("Hauteur réelle requise"),
  measuredWeightKg: z.coerce.number().positive("Poids réel requis"),
  condition: z.string().default("BON_ETAT"),
  observations: z.string().optional().nullable(),
  targetStatus: z
    .enum(["RECEIVED_AT_WAREHOUSE", "IN_CONTROL", "STORED"])
    .default("STORED"),
  photoUrls: z.array(z.string()).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "warehouse:read", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const [receptions, warehouses, awaitingParcels] = await Promise.all([
    prisma.warehouseReception.findMany({
      orderBy: { receivedAt: "desc" },
      include: {
        parcel: {
          include: {
            clientProfile: {
              include: { user: { select: { firstName: true, lastName: true } } },
            },
          },
        },
        warehouse: true,
        location: true,
        agent: { select: { firstName: true, lastName: true } },
        photos: true,
      },
    }),
    prisma.warehouse.findMany({
      where: { isActive: true },
      include: { locations: { orderBy: { code: "asc" } } },
    }),
    prisma.parcel.findMany({
      where: {
        warehouseReception: null,
        status: {
          notIn: ["REFUSED", "CANCELLED", "DELIVERED", "IN_TRANSIT", "ARRIVED_MADAGASCAR"],
        },
      },
      orderBy: { createdAt: "desc" },
      include: {
        clientProfile: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
      },
    }),
  ]);

  return Response.json(
    serializePrisma({
      receptions,
      warehouses,
      awaitingParcels,
    })
  );
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "warehouse:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = receptionCreateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Données de réception invalides" },
      { status: 400 }
    );
  }

  const parcel = await prisma.parcel.findUnique({
    where: { id: parsed.data.parcelId },
    include: {
      warehouseReception: true,
      clientProfile: { select: { userId: true } },
      pickupRequest: true,
    },
  });

  if (!parcel) {
    return Response.json({ error: "Colis introuvable" }, { status: 404 });
  }
  if (parcel.warehouseReception) {
    return Response.json(
      { error: "Ce colis a déjà été réceptionné à l'entrepôt." },
      { status: 409 }
    );
  }

  const measuredVolumeM3 = calculateVolumeM3(
    parsed.data.measuredLengthCm,
    parsed.data.measuredWidthCm,
    parsed.data.measuredHeightCm
  );

  const reception = await prisma.$transaction(async (tx) => {
    const rec = await tx.warehouseReception.create({
      data: {
        parcelId: parcel.id,
        warehouseId: parsed.data.warehouseId,
        locationId: parsed.data.locationId || null,
        agentId: user.id,
        measuredLengthCm: parsed.data.measuredLengthCm,
        measuredWidthCm: parsed.data.measuredWidthCm,
        measuredHeightCm: parsed.data.measuredHeightCm,
        measuredWeightKg: parsed.data.measuredWeightKg,
        measuredVolumeM3,
        condition: parsed.data.condition,
        observations: parsed.data.observations || null,
        photos: parsed.data.photoUrls?.length
          ? {
              create: parsed.data.photoUrls.map((url) => ({ url })),
            }
          : undefined,
      },
      include: { warehouse: true, location: true, photos: true },
    });

    if (parsed.data.locationId) {
      await tx.warehouseLocation.update({
        where: { id: parsed.data.locationId },
        data: { isOccupied: true },
      });
    }

    await tx.parcel.update({
      where: { id: parcel.id },
      data: {
        actualLengthCm: parsed.data.measuredLengthCm,
        actualWidthCm: parsed.data.measuredWidthCm,
        actualHeightCm: parsed.data.measuredHeightCm,
        actualWeightKg: parsed.data.measuredWeightKg,
        actualVolumeM3: measuredVolumeM3,
        status: parsed.data.targetStatus,
      },
    });

    if (parcel.pickupRequest && parcel.pickupRequest.status !== "COMPLETED") {
      await tx.pickupRequest.update({
        where: { id: parcel.pickupRequest.id },
        data: { status: "COMPLETED" },
      });
    }

    await tx.parcelStatusHistory.createMany({
      data: [
        {
          parcelId: parcel.id,
          status: "RECEIVED_AT_WAREHOUSE",
          comment: `Réceptionné physiquement à ${rec.warehouse.name} (${parsed.data.measuredWeightKg} kg, ${measuredVolumeM3.toFixed(4)} m³).`,
          agentId: user.id,
          agentName: `${user.firstName} ${user.lastName}`,
        },
        ...(parsed.data.targetStatus !== "RECEIVED_AT_WAREHOUSE"
          ? [
              {
                parcelId: parcel.id,
                status: parsed.data.targetStatus,
                comment: rec.location
                  ? `Contrôlé et stocké en emplacement ${rec.location.code}.`
                  : "Contrôlé et stocké en zone d'expédition.",
                agentId: user.id,
                agentName: `${user.firstName} ${user.lastName}`,
              },
            ]
          : []),
      ],
    });

    return rec;
  });

  await createNotification({
    userId: parcel.clientProfile.userId,
    type: "SUCCESS",
    title: `Colis ${parcel.reference} réceptionné — Attestation PDF disponible`,
    message: `Votre colis a été physiquement réceptionné, contrôlé et pris en charge (${parsed.data.measuredWeightKg} kg, ${measuredVolumeM3.toFixed(
      4
    )} m³). Votre attestation de prise en charge signée électroniquement est prête à télécharger.`,
    link: `/client/colis/${parcel.id}`,
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "WAREHOUSE_RECEPTION",
    entity: "WarehouseReception",
    entityId: reception.id,
    details: {
      parcelRef: parcel.reference,
      measuredWeightKg: parsed.data.measuredWeightKg,
      measuredVolumeM3,
    },
    ...meta,
  });

  return Response.json(serializePrisma(reception), { status: 201 });
}
