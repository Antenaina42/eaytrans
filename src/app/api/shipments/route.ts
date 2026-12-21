import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { generateReference, serializePrisma } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const staff = isStaffRole(user.role);
  if (staff && !hasPermission(user.role, "shipments:read", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const shipments = await prisma.shipment.findMany({
    where: !staff
      ? {
          container: {
            parcels: {
              some: {
                parcel: {
                  clientProfileId: user.clientProfileId || "__NONE__",
                },
              },
            },
          },
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      container: {
        include: {
          parcels: {
            where: !staff
              ? { parcel: { clientProfileId: user.clientProfileId || "__NONE__" } }
              : undefined,
            include: {
              parcel: {
                include: {
                  clientProfile: {
                    include: {
                      user: { select: { firstName: true, lastName: true } },
                    },
                  },
                },
              },
            },
          },
        },
      },
      documents: {
        where: !staff ? { isClientVisible: true } : undefined,
        orderBy: { createdAt: "desc" },
      },
      timeline: { orderBy: { createdAt: "desc" } },
    },
  });

  return Response.json(serializePrisma(shipments));
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "shipments:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const body = await request.json();
  const containerId = String(body.containerId || "");
  if (!containerId) {
    return Response.json({ error: "Conteneur requis" }, { status: 400 });
  }

  const container = await prisma.container.findUnique({
    where: { id: containerId },
    include: { shipment: true },
  });
  if (!container) {
    return Response.json({ error: "Conteneur introuvable" }, { status: 404 });
  }
  if (container.shipment) {
    return Response.json(
      { error: "Une expédition est déjà associée à ce conteneur." },
      { status: 409 }
    );
  }

  const shipment = await prisma.shipment.create({
    data: {
      reference: generateReference("EXP"),
      containerId,
      billOfLading: body.billOfLading || null,
      shippingCompany: body.shippingCompany || container.shippingCompany,
      departurePort: body.departurePort || container.departurePort,
      arrivalPort: body.arrivalPort || container.arrivalPort,
      plannedDepartureDate: container.plannedDepartureDate,
      plannedArrivalDate: container.plannedArrivalDate,
      status: "PREPARATION",
      timeline: {
        create: {
          status: "PREPARATION",
          title: "Expédition créée",
          description: `Dossier d'expédition ouvert pour le conteneur ${container.containerNumber}.`,
          location: container.departurePort || "France",
        },
      },
    },
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "CREATE_SHIPMENT",
    entity: "Shipment",
    entityId: shipment.id,
    details: { reference: shipment.reference, containerNumber: container.containerNumber },
    ...meta,
  });

  return Response.json(serializePrisma(shipment), { status: 201 });
}
