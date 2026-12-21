import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { containerCreateSchema } from "@/lib/validations/container";
import { computeContainerMetrics } from "@/lib/logistics";
import { generateReference, serializePrisma, toNumber } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "containers:read", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const [containers, templates] = await Promise.all([
    prisma.container.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        shipment: true,
        _count: { select: { parcels: true } },
      },
    }),
    prisma.containerTemplate.findMany({
      where: { isActive: true },
      orderBy: { capacityM3: "asc" },
    }),
  ]);

  const enriched = containers.map((c) => {
    const metrics = computeContainerMetrics({
      capacityM3: c.capacityM3,
      maxWeightKg: c.maxWeightKg,
      usedVolumeM3: c.usedVolumeM3,
      usedWeightKg: c.usedWeightKg,
      parcelCount: c._count.parcels,
      alertThreshold50: c.alertThreshold50,
      alertThreshold75: c.alertThreshold75,
      alertThreshold90: c.alertThreshold90,
      alertThresholds: c.alertThresholds,
    });
    return {
      ...serializePrisma(c),
      metrics,
    };
  });

  return Response.json({
    containers: enriched,
    templates: serializePrisma(templates),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "containers:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const body = await request.json();
  const parsed = containerCreateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Données conteneur invalides" },
      { status: 400 }
    );
  }

  const containerNumber = parsed.data.containerNumber.trim().toUpperCase();
  const existing = await prisma.container.findUnique({
    where: { containerNumber },
  });
  if (existing) {
    return Response.json(
      { error: `Le conteneur ${containerNumber} existe déjà.` },
      { status: 409 }
    );
  }

  const settings = await prisma.companySettings.findFirst();
  const depPort =
    parsed.data.departurePort || settings?.defaultDeparturePort || "Port du Havre (FRLEH)";
  const arrPort =
    parsed.data.arrivalPort || settings?.defaultArrivalPort || "Port de Toamasina (MGTMM)";

  const created = await prisma.$transaction(async (tx) => {
    const container = await tx.container.create({
      data: {
        containerNumber,
        type: parsed.data.type,
        customTypeName: parsed.data.customTypeName || null,
        capacityM3: parsed.data.capacityM3,
        maxWeightKg: parsed.data.maxWeightKg,
        innerLengthCm: parsed.data.innerLengthCm ?? null,
        innerWidthCm: parsed.data.innerWidthCm ?? null,
        innerHeightCm: parsed.data.innerHeightCm ?? null,
        departurePort: depPort,
        arrivalPort: arrPort,
        shippingCompany: parsed.data.shippingCompany || null,
        bookingReference: parsed.data.bookingReference || null,
        plannedDepartureDate: parsed.data.plannedDepartureDate
          ? new Date(parsed.data.plannedDepartureDate)
          : null,
        plannedArrivalDate: parsed.data.plannedArrivalDate
          ? new Date(parsed.data.plannedArrivalDate)
          : null,
        alertThreshold50: parsed.data.alertThreshold50,
        alertThreshold75: parsed.data.alertThreshold75,
        alertThreshold90: parsed.data.alertThreshold90,
        alertThresholds: parsed.data.alertThresholds ?? [50, 75, 90, 100],
        status: "CREATED",
      },
    });

    await tx.shipment.create({
      data: {
        reference: generateReference("EXP"),
        containerId: container.id,
        shippingCompany: parsed.data.shippingCompany || null,
        departurePort: depPort,
        arrivalPort: arrPort,
        plannedDepartureDate: parsed.data.plannedDepartureDate
          ? new Date(parsed.data.plannedDepartureDate)
          : null,
        plannedArrivalDate: parsed.data.plannedArrivalDate
          ? new Date(parsed.data.plannedArrivalDate)
          : null,
        status: "PREPARATION",
        timeline: {
          create: {
            status: "PREPARATION",
            title: "Conteneur créé et ouvert au groupage",
            description: `Conteneur ${containerNumber} (${toNumber(
              parsed.data.capacityM3
            )} m³) prêt à recevoir les colis validés.`,
            location: depPort,
          },
        },
      },
    });

    return container;
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "CREATE_CONTAINER",
    entity: "Container",
    entityId: created.id,
    details: { containerNumber, capacityM3: parsed.data.capacityM3 },
    ...meta,
  });

  return Response.json(serializePrisma(created), { status: 201 });
}
