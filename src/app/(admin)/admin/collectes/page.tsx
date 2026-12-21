import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { toNumber } from "@/lib/utils";
import { listPickupSchedulesSafe } from "@/lib/pickup-schedules";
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

  let rawPickups: Awaited<ReturnType<typeof prisma.pickupRequest.findMany<{
    include: {
      parcel: {
        include: {
          clientProfile: {
            include: { user: { select: { firstName: true; lastName: true; phone: true } } };
          };
        };
      };
      assignments: {
        include: { agent: { select: { id: true; firstName: true; lastName: true; phone: true } } };
      };
    };
  }>>> = [];
  let agents: { id: string; firstName: string; lastName: string; phone: string | null }[] = [];

  try {
    [rawPickups, agents] = await Promise.all([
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
  } catch (err) {
    console.error("[AdminCollectesPage] Error loading pickups/agents:", err);
  }

  const rawSchedules = await listPickupSchedulesSafe();

  const pickups = rawPickups.map((p) => ({
    id: p.id,
    parcelId: p.parcelId,
    parcelRef: p.parcel?.reference || p.parcelId,
    parcelName: p.parcel?.name || "Colis",
    weightKg: toNumber(p.parcel?.weightKg ?? 0),
    address: p.address,
    address2: p.address2,
    postalCode: p.postalCode,
    city: p.city,
    contactName: p.contactName,
    contactPhone: p.contactPhone,
    preferredDate: p.preferredDate?.toISOString() ?? null,
    preferredSlot: p.preferredSlot,
    status: p.status,
    isDemo: p.isDemo,
    assignedAgent: p.assignments[0]?.agent ?? null,
  }));

  const serializedSchedules = rawSchedules.map((s) => ({
    id: s.id,
    title: s.title,
    city: s.city,
    postalCode: s.postalCode,
    region: s.region,
    meetingPoint: s.meetingPoint,
    collectionDate: s.collectionDate.toISOString(),
    collectionEndDate: s.collectionEndDate ? s.collectionEndDate.toISOString() : null,
    startTime: s.startTime,
    endTime: s.endTime,
    driverName: s.driverName,
    contactPhone: s.contactPhone,
    notes: s.notes,
    status: s.status,
    isPublished: s.isPublished,
    isDemo: s.isDemo,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F2B5B]">
          Gestion des Collectes &amp; Programmes de Tournée
        </h1>
        <p className="text-sm text-slate-600">
          Planifiez vos dates et lieux de collecte publiés sur le site vitrine, et gérez les demandes d&apos;enlèvement clients.
        </p>
      </div>

      <AdminPickupsClient
        initialPickups={pickups}
        initialSchedules={serializedSchedules}
        agents={agents}
      />
    </div>
  );
}
