import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { parcelCreateSchema } from "@/lib/validations/parcel";
import {
  calculateVolumeM3,
  generateReference,
  serializePrisma,
} from "@/lib/utils";
import { ELIGIBLE_FOR_CONTAINER_STATUSES } from "@/lib/constants";
import { createNotification, notifyStaff } from "@/lib/notifications";
import { extractRequestMeta, logActivity } from "@/lib/audit";
import type { ParcelStatus, ReceptionMode } from "@/generated/prisma/enums";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const staff = isStaffRole(user.role);
  if (staff && !hasPermission(user.role, "parcels:read", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();
  const status = searchParams.get("status") as ParcelStatus | null;
  const receptionMode = searchParams.get("receptionMode") as ReceptionMode | null;
  const eligibleOnly = searchParams.get("eligibleForContainer") === "true";
  const clientProfileIdParam = searchParams.get("clientProfileId");

  // Strict tenant isolation for clients
  const clientFilter = staff
    ? clientProfileIdParam || undefined
    : user.clientProfileId || "__NO_CLIENT_PROFILE__";

  const where = {
    ...(clientFilter ? { clientProfileId: clientFilter } : {}),
    ...(status ? { status } : {}),
    ...(receptionMode ? { receptionMode } : {}),
    ...(eligibleOnly
      ? {
          status: { in: ELIGIBLE_FOR_CONTAINER_STATUSES },
          containerParcel: null,
        }
      : {}),
    ...(q
      ? {
          OR: [
            { reference: { contains: q, mode: "insensitive" as const } },
            { name: { contains: q, mode: "insensitive" as const } },
            ...(staff
              ? [
                  {
                    clientProfile: {
                      user: {
                        OR: [
                          { firstName: { contains: q, mode: "insensitive" as const } },
                          { lastName: { contains: q, mode: "insensitive" as const } },
                          { email: { contains: q, mode: "insensitive" as const } },
                        ],
                      },
                    },
                  },
                ]
              : []),
          ],
        }
      : {}),
  };

  const parcels = await prisma.parcel.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      clientProfile: {
        include: {
          user: { select: { firstName: true, lastName: true, email: true, phone: true } },
        },
      },
      photos: true,
      pickupRequest: true,
      warehouseReception: { include: { location: true, warehouse: true } },
      containerParcel: { include: { container: { include: { shipment: true } } } },
    },
  });

  return Response.json(serializePrisma(parcels));
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const staff = isStaffRole(user.role);
  if (staff && !hasPermission(user.role, "parcels:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = parcelCreateSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json(
        { error: parsed.error.issues[0]?.message || "Données colis invalides" },
        { status: 400 }
      );
    }

    let targetClientProfileId = user.clientProfileId;
    if (staff && body.clientProfileId) {
      targetClientProfileId = String(body.clientProfileId);
    }

    if (!targetClientProfileId) {
      return Response.json(
        { error: "Profil client introuvable pour cette déclaration." },
        { status: 400 }
      );
    }

    const volumeM3 = calculateVolumeM3(
      parsed.data.lengthCm,
      parsed.data.widthCm,
      parsed.data.heightCm
    );
    const reference = generateReference("COL");

    const created = await prisma.$transaction(async (tx) => {
      const parcel = await tx.parcel.create({
        data: {
          reference,
          clientProfileId: targetClientProfileId!,
          name: parsed.data.name.trim(),
          description: parsed.data.description.trim(),
          category: parsed.data.category,
          quantity: parsed.data.quantity,
          declaredValue: parsed.data.declaredValue ?? null,
          declaredCurrency: parsed.data.declaredCurrency,
          comment: parsed.data.comment?.trim() || null,
          lengthCm: parsed.data.lengthCm,
          widthCm: parsed.data.widthCm,
          heightCm: parsed.data.heightCm,
          weightKg: parsed.data.weightKg,
          volumeM3,
          receptionMode: parsed.data.receptionMode,
          status: "PENDING_VALIDATION",
          statusHistory: {
            create: [
              {
                status: "DECLARED",
                comment: "Colis déclaré en ligne par l'expéditeur.",
                agentId: user.id,
                agentName: `${user.firstName} ${user.lastName}`,
              },
              {
                status: "PENDING_VALIDATION",
                comment: "En attente de validation par nos services logistiques.",
              },
            ],
          },
          photos: parsed.data.photoUrls?.length
            ? {
                create: parsed.data.photoUrls.map((url) => ({
                  url,
                  isAdmin: staff,
                })),
              }
            : undefined,
        },
        include: {
          photos: true,
          statusHistory: true,
        },
      });

      if (parsed.data.receptionMode === "HOME_PICKUP" && parsed.data.pickup) {
        await tx.pickupRequest.create({
          data: {
            parcelId: parcel.id,
            address: parsed.data.pickup.address.trim(),
            address2: parsed.data.pickup.address2?.trim() || null,
            postalCode: parsed.data.pickup.postalCode.trim(),
            city: parsed.data.pickup.city.trim(),
            contactName: parsed.data.pickup.contactName.trim(),
            contactPhone: parsed.data.pickup.contactPhone.trim(),
            accessInstructions: parsed.data.pickup.accessInstructions?.trim() || null,
            preferredDate: parsed.data.pickup.preferredDate
              ? new Date(parsed.data.pickup.preferredDate)
              : null,
            preferredSlot: parsed.data.pickup.preferredSlot || null,
            latitude: parsed.data.pickup.latitude ?? null,
            longitude: parsed.data.pickup.longitude ?? null,
            status: "REQUESTED",
          },
        });
      }

      return parcel;
    });

    await createNotification({
      userId: user.id,
      type: "PARCEL_UPDATE",
      title: `Colis ${reference} enregistré`,
      message: `Votre déclaration « ${created.name} » (${volumeM3.toFixed(
        4
      )} m³) est en attente de validation.`,
      link: `/client/colis/${created.id}`,
    });

    await notifyStaff({
      roles: ["SUPER_ADMIN", "ADMIN", "RECEPTION_AGENT", "LOGISTICS_AGENT"],
      type: "PARCEL_UPDATE",
      title: `Nouveau colis déclaré : ${reference}`,
      message: `${user.firstName} ${user.lastName} a déclaré « ${created.name} » (${parsed.data.weightKg} kg, ${volumeM3.toFixed(3)} m³).`,
      link: `/admin/colis/${created.id}`,
    });

    const meta = extractRequestMeta(request);
    await logActivity({
      userId: user.id,
      action: "CREATE_PARCEL",
      entity: "Parcel",
      entityId: created.id,
      details: { reference, receptionMode: parsed.data.receptionMode, volumeM3 },
      ...meta,
    });

    return Response.json(serializePrisma(created), { status: 201 });
  } catch (err) {
    console.error("Create parcel error:", err);
    return Response.json(
      { error: "Erreur lors de l'enregistrement du colis." },
      { status: 500 }
    );
  }
}
