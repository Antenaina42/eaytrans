import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { serializePrisma } from "@/lib/utils";
import { AdminShipmentsClient } from "@/components/admin/admin-shipments-client";

export const metadata = {
  title: "Expéditions Maritimes | Exportation Plateforme",
};

export default async function AdminShipmentsPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }

  const [shipments, availableContainers] = await Promise.all([
    prisma.shipment.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        container: {
          include: {
            parcels: {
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
        timeline: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.container.findMany({
      where: {
        shipment: null,
      },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { parcels: true } },
      },
    }),
  ]);

  return (
    <AdminShipmentsClient
      initialShipments={serializePrisma(shipments)}
      availableContainers={serializePrisma(availableContainers)}
    />
  );
}
