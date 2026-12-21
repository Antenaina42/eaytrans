import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { serializePrisma } from "@/lib/utils";
import { getNotificationChannelStatuses } from "@/lib/notifications";
import { AdminSettingsClient } from "@/components/admin/admin-settings-client";

export const metadata = {
  title: "Paramètres & Configuration | Exportation Plateforme",
};

export default async function AdminSettingsPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }

  const [settings, warehouses, docTemplates, containerTemplates, channels] =
    await Promise.all([
      prisma.companySettings.findFirst(),
      prisma.warehouse.findMany({ include: { locations: { orderBy: { code: "asc" } } } }),
      prisma.documentTemplate.findMany({ orderBy: { type: "asc" } }),
      prisma.containerTemplate.findMany({ orderBy: { capacityM3: "asc" } }),
      getNotificationChannelStatuses(),
    ]);

  return (
    <AdminSettingsClient
      initialData={serializePrisma({
        settings,
        warehouses,
        docTemplates,
        containerTemplates,
        channels,
      })}
    />
  );
}
