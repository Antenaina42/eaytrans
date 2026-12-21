import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { serializePrisma } from "@/lib/utils";
import { AdminUsersClient } from "@/components/admin/admin-users-client";

export const metadata = {
  title: "Gestion Utilisateurs & RBAC | Exportation Plateforme",
};

export default async function AdminUsersPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }

  const [users, roles, permissions] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ role: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        isDemo: true,
        createdAt: true,
      },
    }),
    prisma.role.findMany({
      include: {
        permissions: { include: { permission: true } },
      },
    }),
    prisma.permission.findMany({ orderBy: [{ module: "asc" }, { code: "asc" }] }),
  ]);

  return (
    <AdminUsersClient
      initialUsers={serializePrisma(users)}
      roles={serializePrisma(roles)}
      permissions={serializePrisma(permissions)}
    />
  );
}
