import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { serializePrisma } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";
import { ensurePickupSchedulesTable } from "@/lib/pickup-schedules";

const scheduleSchema = z.object({
  title: z.string().min(3, "Titre requis (min. 3 caractères)"),
  city: z.string().min(2, "Ville requise"),
  postalCode: z.string().optional().nullable(),
  region: z.string().optional().nullable(),
  meetingPoint: z.string().min(3, "Lieu ou secteur de collecte requis"),
  collectionDate: z.string().min(1, "Date de début requise"),
  collectionEndDate: z.string().optional().nullable(),
  startTime: z.string().min(3, "Heure de début requise"),
  endTime: z.string().min(3, "Heure de fin requise"),
  driverName: z.string().optional().nullable(),
  contactPhone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  status: z.enum(["OPEN", "FULL", "COMPLETED", "CANCELLED"]).default("OPEN"),
  isPublished: z.boolean().default(true),
});

export async function GET(request: Request) {
  await ensurePickupSchedulesTable();
  const { searchParams } = new URL(request.url);
  const publicOnly = searchParams.get("public") === "1";

  const user = await getCurrentUser();
  const isStaff = !!(user && isStaffRole(user.role));

  if (!isStaff || publicOnly) {
    const schedules = await prisma.pickupSchedule.findMany({
      where: {
        isPublished: true,
        status: { in: ["OPEN", "FULL"] },
      },
      orderBy: { collectionDate: "asc" },
    });
    return Response.json(serializePrisma(schedules));
  }

  if (!hasPermission(user.role, "pickups:read", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const schedules = await prisma.pickupSchedule.findMany({
    orderBy: { collectionDate: "asc" },
  });
  return Response.json(serializePrisma(schedules));
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "pickups:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  await ensurePickupSchedulesTable();
  const body = await request.json();
  const parsed = scheduleSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Données programme invalides" },
      { status: 400 }
    );
  }

  const startDt = new Date(parsed.data.collectionDate);
  const endDt = parsed.data.collectionEndDate ? new Date(parsed.data.collectionEndDate) : null;
  if (endDt && endDt.getTime() < startDt.getTime()) {
    return Response.json(
      { error: "La date de fin doit être postérieure ou égale à la date de début." },
      { status: 400 }
    );
  }

  const created = await prisma.pickupSchedule.create({
    data: {
      title: parsed.data.title.trim(),
      city: parsed.data.city.trim(),
      postalCode: parsed.data.postalCode?.trim() || null,
      region: parsed.data.region?.trim() || null,
      meetingPoint: parsed.data.meetingPoint.trim(),
      collectionDate: startDt,
      collectionEndDate: endDt,
      startTime: parsed.data.startTime.trim(),
      endTime: parsed.data.endTime.trim(),
      driverName: parsed.data.driverName?.trim() || null,
      contactPhone: parsed.data.contactPhone?.trim() || null,
      notes: parsed.data.notes?.trim() || null,
      status: parsed.data.status,
      isPublished: parsed.data.isPublished,
    },
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "CREATE_PICKUP_SCHEDULE",
    entity: "PickupSchedule",
    entityId: created.id,
    details: { title: created.title, city: created.city, collectionDate: created.collectionDate },
    ...meta,
  });

  return Response.json(serializePrisma(created), { status: 201 });
}
