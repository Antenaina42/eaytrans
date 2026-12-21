import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { serializePrisma } from "@/lib/utils";
import type { PickupStatus } from "@/generated/prisma/enums";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Authentification requise" }, { status: 401 });
  }

  const staff = isStaffRole(user.role);
  if (staff && !hasPermission(user.role, "pickups:read", user.permissions)) {
    return Response.json({ error: "Permissions insuffisantes" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") as PickupStatus | null;

  const pickups = await prisma.pickupRequest.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(!staff
        ? { parcel: { clientProfileId: user.clientProfileId || "__NONE__" } }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      parcel: {
        include: {
          clientProfile: {
            include: {
              user: { select: { firstName: true, lastName: true, email: true, phone: true } },
            },
          },
        },
      },
      assignments: {
        include: {
          agent: { select: { id: true, firstName: true, lastName: true, phone: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return Response.json(serializePrisma(pickups));
}
