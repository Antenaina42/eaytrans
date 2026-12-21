import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { serializePrisma } from "@/lib/utils";
import { AdminWarehouseClient } from "@/components/admin/admin-warehouse-client";

export const metadata = {
  title: "Gestion Entrepôt | Exportation Plateforme",
};

export default async function AdminWarehousePage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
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

  return (
    <AdminWarehouseClient
      initialReceptions={serializePrisma(receptions)}
      warehouses={serializePrisma(warehouses)}
      awaitingParcels={serializePrisma(awaitingParcels)}
    />
  );
}
