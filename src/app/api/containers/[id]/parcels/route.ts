import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { assignParcelsSchema } from "@/lib/validations/container";
import {
  assignParcelsToContainerAtomic,
  removeParcelFromContainerAtomic,
} from "@/lib/logistics";
import { serializePrisma } from "@/lib/utils";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "containers:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = assignParcelsSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message || "Sélection invalide" },
      { status: 400 }
    );
  }

  try {
    const updated = await assignParcelsToContainerAtomic({
      containerId: id,
      parcelIds: parsed.data.parcelIds,
      agentId: user.id,
      agentName: `${user.firstName} ${user.lastName}`,
    });

    // Ensure linked shipment reflects LOADING if in PREPARATION
    await prisma.shipment.updateMany({
      where: { containerId: id, status: { in: ["PREPARATION", "AWAITING_LOADING"] } },
      data: { status: "LOADING" },
    });

    return Response.json(serializePrisma(updated));
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur lors de l'affectation des colis.";
    return Response.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    return Response.json({ error: "Accès refusé" }, { status: 403 });
  }
  if (!hasPermission(user.role, "containers:write", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  let parcelId = searchParams.get("parcelId");

  if (!parcelId) {
    try {
      const body = await request.json();
      parcelId = body.parcelId;
    } catch {
      // ignore
    }
  }

  if (!parcelId) {
    return Response.json({ error: "parcelId requis" }, { status: 400 });
  }

  try {
    const updated = await removeParcelFromContainerAtomic({
      containerId: id,
      parcelId,
      agentId: user.id,
      agentName: `${user.firstName} ${user.lastName}`,
    });

    return Response.json(serializePrisma(updated));
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erreur lors du retrait du colis.";
    return Response.json({ error: message }, { status: 400 });
  }
}
