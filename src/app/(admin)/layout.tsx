import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }
  if (!isStaffRole(user.role)) {
    redirect("/client/dashboard");
  }

  const [unreadCount, pendingParcelsCount] = await Promise.all([
    prisma.notification.count({
      where: { userId: user.id, isRead: false },
    }),
    prisma.parcel.count({
      where: { status: { in: ["DECLARED", "PENDING_VALIDATION"] } },
    }),
  ]);

  return (
    <div className="flex min-h-screen bg-[#F4F7FB]">
      <AdminSidebar
        role={user.role}
        permissions={user.permissions}
        pendingParcelsCount={pendingParcelsCount}
        unreadNotificationsCount={unreadCount}
      />
      <div className="flex flex-1 flex-col min-w-0 lg:pl-68">
        <DashboardHeader
          mode="admin"
          user={user}
          unreadCount={unreadCount}
          pendingParcelsCount={pendingParcelsCount}
        />
        <main className="flex-1 w-full mx-auto p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8">
          {children}
        </main>
        <MobileBottomNav
          mode="admin"
          role={user.role}
          permissions={user.permissions}
          pendingParcelsCount={pendingParcelsCount}
        />
      </div>
    </div>
  );
}
