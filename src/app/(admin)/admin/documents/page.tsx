import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { serializePrisma } from "@/lib/utils";
import { AdminDocumentsClient } from "@/components/admin/admin-documents-client";

export const metadata = {
  title: "Centre de Documents | Exportation Plateforme",
};

export default async function AdminDocumentsPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }

  const [parcels, containers, invoices] = await Promise.all([
    prisma.parcel.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      include: {
        clientProfile: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
      },
    }),
    prisma.container.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        _count: { select: { parcels: true } },
      },
    }),
    prisma.invoice.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        clientProfile: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
      },
    }),
  ]);

  return (
    <AdminDocumentsClient
      parcels={serializePrisma(parcels)}
      containers={serializePrisma(containers)}
      invoices={serializePrisma(invoices)}
    />
  );
}
