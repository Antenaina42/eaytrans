import { z } from "zod";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { serializePrisma } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";
import { ensurePickupSchedulesTable } from "@/lib/pickup-schedules";

const updateSchema = z.object({
  title: z.string().min(3).optional(),
  city: z.string().min(2).optional(),
  postalCode: z.string().optional().nullable(),
  region: z.string().optional().nullable(),
  meetingPoint: z.string().min(3).optional(),
  collectionDate: z.string().optional(),
  collectionEndDate: z.string().optional().nullable(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  driverName: z.string().optional().nullable(),
  contactPhone: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  status: z.enum(["OPEN", "FULL", "COMPLETED", "CANCELLED"]).optional(),
  isPublished: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "pickups:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  await ensurePickupSchedulesTable();
  const { id } = await context.params;
  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Données invalides" },
      { status: 400 }
    );
  }

  if (parsed.data.collectionDate && parsed.data.collectionEndDate) {
    if (new Date(parsed.data.collectionEndDate).getTime() < new Date(parsed.data.collectionDate).getTime()) {
      return Response.json(
        { error: "La date de fin doit être postérieure ou égale à la date de début." },
        { status: 400 }
      );
    }
  }

  const updated = await prisma.pickupSchedule.update({
    where: { id },
    data: {
      ...(parsed.data.title !== undefined && { title: parsed.data.title.trim() }),
      ...(parsed.data.city !== undefined && { city: parsed.data.city.trim() }),
      ...(parsed.data.postalCode !== undefined && { postalCode: parsed.data.postalCode?.trim() || null }),
      ...(parsed.data.region !== undefined && { region: parsed.data.region?.trim() || null }),
      ...(parsed.data.meetingPoint !== undefined && { meetingPoint: parsed.data.meetingPoint.trim() }),
      ...(parsed.data.collectionDate !== undefined && { collectionDate: new Date(parsed.data.collectionDate) }),
      ...(parsed.data.collectionEndDate !== undefined && {
        collectionEndDate: parsed.data.collectionEndDate ? new Date(parsed.data.collectionEndDate) : null,
      }),
      ...(parsed.data.startTime !== undefined && { startTime: parsed.data.startTime.trim() }),
      ...(parsed.data.endTime !== undefined && { endTime: parsed.data.endTime.trim() }),
      ...(parsed.data.driverName !== undefined && { driverName: parsed.data.driverName?.trim() || null }),
      ...(parsed.data.contactPhone !== undefined && { contactPhone: parsed.data.contactPhone?.trim() || null }),
      ...(parsed.data.notes !== undefined && { notes: parsed.data.notes?.trim() || null }),
      ...(parsed.data.status !== undefined && { status: parsed.data.status }),
      ...(parsed.data.isPublished !== undefined && { isPublished: parsed.data.isPublished }),
    },
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "UPDATE_PICKUP_SCHEDULE",
    entity: "PickupSchedule",
    entityId: id,
    details: { status: updated.status, isPublished: updated.isPublished },
    ...meta,
  });

  return Response.json(serializePrisma(updated));
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "pickups:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  await ensurePickupSchedulesTable();
  const { id } = await context.params;
  await prisma.pickupSchedule.delete({ where: { id } });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "DELETE_PICKUP_SCHEDULE",
    entity: "PickupSchedule",
    entityId: id,
    ...meta,
  });

  return Response.json({ ok: true });
}
