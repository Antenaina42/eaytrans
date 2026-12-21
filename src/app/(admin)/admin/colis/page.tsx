import { redirect } from "next/navigation";
import Link from "next/link";
import { PackagePlus } from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { toNumber } from "@/lib/utils";
import { AdminParcelsClient } from "@/components/admin/admin-parcels-client";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ParcelStatus } from "@/generated/prisma/enums";

export const dynamic = "force-dynamic";

export default async function AdminColisPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }
  if (!hasPermission(user.role, "parcels:read", user.permissions)) {
    redirect("/admin/dashboard");
  }

  const { q, status } = await searchParams;

  const rawParcels = await prisma.parcel.findMany({
    where: {
      ...(status ? { status: status as ParcelStatus } : {}),
      ...(q
        ? {
            OR: [
              { reference: { contains: q, mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
              {
                clientProfile: {
                  user: {
                    OR: [
                      { firstName: { contains: q, mode: "insensitive" } },
                      { lastName: { contains: q, mode: "insensitive" } },
                    ],
                  },
                },
              },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      clientProfile: {
        include: {
          user: { select: { firstName: true, lastName: true, email: true } },
        },
      },
      warehouseReception: { select: { id: true } },
      containerParcel: {
        include: { container: { select: { containerNumber: true } } },
      },
    },
  });

  const parcels = rawParcels.map((p) => ({
    id: p.id,
    reference: p.reference,
    name: p.name,
    category: p.category,
    quantity: p.quantity,
    weightKg: toNumber(p.weightKg),
    volumeM3: toNumber(p.volumeM3),
    actualWeightKg: p.actualWeightKg !== null ? toNumber(p.actualWeightKg) : null,
    actualVolumeM3: p.actualVolumeM3 !== null ? toNumber(p.actualVolumeM3) : null,
    receptionMode: p.receptionMode,
    status: p.status,
    isDemo: p.isDemo,
    createdAt: p.createdAt.toISOString(),
    clientName: `${p.clientProfile.user.firstName} ${p.clientProfile.user.lastName}`,
    containerNumber: p.containerParcel?.container.containerNumber ?? null,
    hasReception: Boolean(p.warehouseReception),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2B5B]">
            Gestion générale des colis
          </h1>
          <p className="text-sm text-slate-600">
            Validez, pesez, modifiez les dimensions et assignez les colis aux conteneurs.
          </p>
        </div>
      </div>

      <AdminParcelsClient
        initialParcels={parcels}
        initialQuery={q || ""}
        initialStatus={status || "ALL"}
      />
    </div>
  );
}
