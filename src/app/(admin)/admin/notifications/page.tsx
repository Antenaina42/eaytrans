import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { serializePrisma } from "@/lib/utils";
import { AdminNotificationsClient } from "@/components/admin/admin-notifications-client";

export const metadata = {
  title: "Notifications & Messages | Exportation Plateforme",
};

export default async function AdminNotificationsPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }

  const [notifications, contactMessages] = await Promise.all([
    prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      take: 80,
    }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 80,
    }),
  ]);

  return (
    <AdminNotificationsClient
      notifications={serializePrisma(notifications)}
      contactMessages={serializePrisma(contactMessages)}
    />
  );
}
