import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { serializePrisma } from "@/lib/utils";
import { AdminJournalClient } from "@/components/admin/admin-journal-client";

export const metadata = {
  title: "Journal d'Audit | Exportation Plateforme",
};

export default async function AdminJournalPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }

  const logs = await prisma.activityLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    include: {
      user: { select: { firstName: true, lastName: true, email: true, role: true } },
    },
  });

  return <AdminJournalClient initialLogs={serializePrisma(logs)} />;
}
