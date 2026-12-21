"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  Boxes,
  Container,
  Euro,
  FileText,
  LayoutDashboard,
  MapPin,
  Package,
  Settings,
  ShieldCheck,
  Ship,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";
import { type AppPermission, hasPermission } from "@/lib/permissions";

interface AdminNavGroup {
  title: string;
  items: {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    permission: AppPermission;
    badgeKey?: "pending" | "notifications";
  }[];
}

const ADMIN_GROUPS: AdminNavGroup[] = [
  {
    title: "Principal",
    items: [
      {
        label: "Tableau de bord",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
        permission: "dashboard:view",
      },
    ],
  },
  {
    title: "Opérations",
    items: [
      {
        label: "Clients",
        href: "/admin/clients",
        icon: Users,
        permission: "clients:read",
      },
      {
        label: "Gestion des colis",
        href: "/admin/colis",
        icon: Package,
        permission: "parcels:read",
        badgeKey: "pending",
      },
      {
        label: "Collectes & Programme",
        href: "/admin/collectes",
        icon: MapPin,
        permission: "pickups:read",
      },
      {
        label: "Entrepôt France",
        href: "/admin/entrepot",
        icon: Boxes,
        permission: "warehouse:read",
      },
    ],
  },
  {
    title: "Logistique & Fret",
    items: [
      {
        label: "Conteneurs 3D",
        href: "/admin/conteneurs",
        icon: Container,
        permission: "containers:read",
      },
      {
        label: "Expéditions",
        href: "/admin/expeditions",
        icon: Ship,
        permission: "shipments:read",
      },
    ],
  },
  {
    title: "Finances & Docs",
    items: [
      {
        label: "Finances & Tarifs",
        href: "/admin/finances",
        icon: Euro,
        permission: "finances:read",
      },
      {
        label: "Documents PDF",
        href: "/admin/documents",
        icon: FileText,
        permission: "documents:read",
      },
    ],
  },
  {
    title: "Administration",
    items: [
      {
        label: "Notifications",
        href: "/admin/notifications",
        icon: Bell,
        permission: "notifications:read",
        badgeKey: "notifications",
      },
      {
        label: "Utilisateurs & Rôles",
        href: "/admin/utilisateurs",
        icon: ShieldCheck,
        permission: "users:read",
      },
      {
        label: "Paramètres",
        href: "/admin/parametres",
        icon: Settings,
        permission: "settings:read",
      },
      {
        label: "Journal & Sauvegarde",
        href: "/admin/journal",
        icon: Activity,
        permission: "logs:read",
      },
    ],
  },
];

export function AdminSidebarNav({
  role,
  permissions,
  pendingParcelsCount = 0,
  unreadNotificationsCount = 0,
  onNavigate,
}: {
  role: string;
  permissions: string[];
  pendingParcelsCount?: number;
  unreadNotificationsCount?: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-[#081733] text-slate-200">
      <div className="flex h-16 items-center px-5 border-b border-white/10">
        <BrandLogo href="/admin/dashboard" light />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {ADMIN_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) =>
            hasPermission(role, item.permission, permissions)
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.title} className="space-y-1">
              <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-sky-300/65">
                {group.title}
              </div>
              {visibleItems.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                const badgeCount =
                  item.badgeKey === "pending"
                    ? pendingParcelsCount
                    : item.badgeKey === "notifications"
                    ? unreadNotificationsCount
                    : 0;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-all",
                      active
                        ? "bg-sky-500/20 text-white border border-sky-400/30 shadow-sm"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon
                        className={cn(
                          "size-4",
                          active ? "text-sky-400" : "text-slate-400"
                        )}
                      />
                      {item.label}
                    </span>
                    {badgeCount > 0 && (
                      <span className="rounded-full bg-[#F97316] px-2 py-0.5 text-[10px] font-bold text-white">
                        {badgeCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>

      <div className="p-4 border-t border-white/10">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center justify-center rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors"
        >
          Site public
        </Link>
      </div>
    </div>
  );
}

export function AdminSidebar(props: {
  role: string;
  permissions: string[];
  pendingParcelsCount?: number;
  unreadNotificationsCount?: number;
}) {
  return (
    <aside className="hidden lg:block w-68 shrink-0 border-r border-slate-200/80">
      <div className="sticky top-0 h-screen">
        <AdminSidebarNav {...props} />
      </div>
    </aside>
  );
}
