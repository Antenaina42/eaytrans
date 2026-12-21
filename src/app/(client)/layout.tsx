import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import prisma from "@/lib/prisma";
import { ClientSidebar } from "@/components/layout/client-sidebar";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

export const dynamic = "force-dynamic";

export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }
  if (isStaffRole(user.role)) {
    redirect("/admin/dashboard");
  }

  const unreadCount = await prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <ClientSidebar unreadCount={unreadCount} />
      <div className="flex flex-1 flex-col min-w-0 lg:pl-68">
        <DashboardHeader mode="client" user={user} unreadCount={unreadCount} />
        <main className="flex-1 w-full mx-auto p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8">
          {children}
        </main>
        <MobileBottomNav mode="client" />
      </div>
    </div>
  );
}
