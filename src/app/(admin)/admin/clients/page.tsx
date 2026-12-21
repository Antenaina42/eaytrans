import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { formatDate } from "@/lib/utils";
import { DemoBadge } from "@/components/shared/status-badge";
import { AdminClientsClient } from "@/components/admin/admin-clients-client";

export const dynamic = "force-dynamic";

export default async function AdminClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }
  if (!hasPermission(user.role, "clients:read", user.permissions)) {
    redirect("/admin/dashboard");
  }

  const { q } = await searchParams;

  const rawClients = await prisma.clientProfile.findMany({
    where: q
      ? {
          OR: [
            { clientRef: { contains: q, mode: "insensitive" } },
            { companyName: { contains: q, mode: "insensitive" } },
            { city: { contains: q, mode: "insensitive" } },
            {
              user: {
                OR: [
                  { firstName: { contains: q, mode: "insensitive" } },
                  { lastName: { contains: q, mode: "insensitive" } },
                  { email: { contains: q, mode: "insensitive" } },
                ],
              },
            },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          isActive: true,
          isDemo: true,
          createdAt: true,
        },
      },
      _count: { select: { parcels: true, invoices: true } },
    },
  });

  const clients = rawClients.map((c) => ({
    id: c.id,
    userId: c.userId,
    clientRef: c.clientRef,
    companyName: c.companyName,
    address: c.address,
    city: c.city,
    postalCode: c.postalCode,
    notes: c.notes,
    createdAt: c.createdAt.toISOString(),
    isDemo: c.isDemo,
    user: {
      id: c.user.id,
      firstName: c.user.firstName,
      lastName: c.user.lastName,
      email: c.user.email,
      phone: c.user.phone,
      isActive: c.user.isActive,
      isDemo: c.user.isDemo,
      createdAt: c.user.createdAt.toISOString(),
    },
    parcelsCount: c._count.parcels,
    invoicesCount: c._count.invoices,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F2B5B]">Gestion des clients</h1>
        <p className="text-sm text-slate-600">
          Consultez et administrez les comptes expéditeurs, entreprises et particuliers.
        </p>
      </div>

      <AdminClientsClient initialClients={clients} initialQuery={q || ""} />
    </div>
  );
}
