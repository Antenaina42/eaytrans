import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { toNumber } from "@/lib/utils";
import { AdminPickupsClient } from "@/components/admin/admin-pickups-client";

export const dynamic = "force-dynamic";

export default async function AdminCollectesPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }
  if (!hasPermission(user.role, "pickups:read", user.permissions)) {
    redirect("/admin/dashboard");
  }

  const [rawPickups, agents] = await Promise.all([
    prisma.pickupRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        parcel: {
          include: {
            clientProfile: {
              include: { user: { select: { firstName: true, lastName: true, phone: true } } },
            },
          },
        },
        assignments: {
          include: { agent: { select: { id: true, firstName: true, lastName: true, phone: true } } },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    prisma.user.findMany({
      where: {
        role: { in: ["COLLECTION_AGENT", "LOGISTICS_AGENT", "ADMIN", "SUPER_ADMIN"] },
        isActive: true,
      },
      select: { id: true, firstName: true, lastName: true, phone: true },
    }),
  ]);

  const pickups = rawPickups.map((p) => ({
    id: p.id,
    parcelId: p.parcelId,
    parcelRef: p.parcel.reference,
    parcelName: p.parcel.name,
    weightKg: toNumber(p.parcel.weightKg),
    address: p.address,
    address2: p.address2,
    postalCode: p.postalCode,
    city: p.city,
    contactName: p.contactName,
    contactPhone: p.contactPhone,
    preferredDate: p.preferredDate?.toISOString() ?? null,
    preferredSlot: p.preferredSlot,
    latitude: p.latitude !== null ? toNumber(p.latitude) : null,
    longitude: p.longitude !== null ? toNumber(p.longitude) : null,
    status: p.status,
    isDemo: p.isDemo,
    assignedAgent: p.assignments[0]?.agent ?? null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F2B5B]">
          Gestion des collectes &amp; Tournées France
        </h1>
        <p className="text-sm text-slate-600">
          Visualisation géographique des enlèvements, planification et affectation des chauffeurs.
        </p>
      </div>

      <AdminPickupsClient initialPickups={pickups} agents={agents} />
    </div>
  );
}
