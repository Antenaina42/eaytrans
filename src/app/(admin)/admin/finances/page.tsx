import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { serializePrisma } from "@/lib/utils";
import { AdminFinancesClient } from "@/components/admin/admin-finances-client";

export const metadata = {
  title: "Finances & Facturation | Exportation Plateforme",
};

export default async function AdminFinancesPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }

  const [tariffs, invoices, quotes, payments, exchangeRates, clients, parcels] =
    await Promise.all([
      prisma.tariff.findMany({ orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] }),
      prisma.invoice.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          clientProfile: {
            include: { user: { select: { firstName: true, lastName: true, email: true } } },
          },
          items: true,
          payments: true,
        },
      }),
      prisma.quote.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          clientProfile: {
            include: { user: { select: { firstName: true, lastName: true } } },
          },
          items: true,
        },
      }),
      prisma.payment.findMany({
        orderBy: { paidAt: "desc" },
        include: {
          invoice: { select: { invoiceNumber: true } },
          clientProfile: {
            include: { user: { select: { firstName: true, lastName: true } } },
          },
        },
      }),
      prisma.exchangeRate.findMany({
        orderBy: { effectiveDate: "desc" },
        take: 15,
      }),
      prisma.clientProfile.findMany({
        orderBy: { createdAt: "desc" },
        include: { user: { select: { firstName: true, lastName: true, email: true } } },
      }),
      prisma.parcel.findMany({
        orderBy: { createdAt: "desc" },
        take: 50,
        select: { id: true, reference: true, name: true, clientProfileId: true },
      }),
    ]);

  return (
    <AdminFinancesClient
      initialData={serializePrisma({
        tariffs,
        invoices,
        quotes,
        payments,
        exchangeRates,
        clients,
        parcels,
      })}
    />
  );
}
