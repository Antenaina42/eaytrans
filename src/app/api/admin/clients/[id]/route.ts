import prisma from "@/lib/prisma";
import { requireStaffPermission } from "@/lib/auth";
import { serializePrisma } from "@/lib/utils";
import { extractRequestMeta, logActivity } from "@/lib/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requireStaffPermission("clients:write");
  if (error) return error;

  const { id } = await context.params;
  const body = await request.json();

  const existing = await prisma.clientProfile.findUnique({
    where: { id },
    include: { user: true },
  });
  if (!existing) {
    return Response.json({ error: "Client introuvable" }, { status: 404 });
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (typeof body.isActive === "boolean") {
      await tx.user.update({
        where: { id: existing.userId },
        data: { isActive: body.isActive },
      });
    }
    return tx.clientProfile.update({
      where: { id },
      data: {
        ...(body.notes !== undefined && { notes: body.notes }),
        ...(body.companyName !== undefined && { companyName: body.companyName }),
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            isActive: true,
            isDemo: true,
          },
        },
      },
    });
  });

  const meta = extractRequestMeta(request);
  await logActivity({
    userId: user.id,
    action: "UPDATE_CLIENT",
    entity: "ClientProfile",
    entityId: id,
    details: { isActive: body.isActive },
    ...meta,
  });

  return Response.json(serializePrisma(updated));
}
