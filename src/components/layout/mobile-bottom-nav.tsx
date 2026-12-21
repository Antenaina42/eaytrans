"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  Container,
  FileText,
  LayoutDashboard,
  MapPin,
  Package,
  PackagePlus,
  Ship,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { hasPermission, type AppPermission } from "@/lib/permissions";

interface BottomItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchExact?: boolean;
  excludePrefix?: string;
  highlight?: boolean;
  permission?: AppPermission;
  badgeCount?: number;
}

export function MobileBottomNav({
  mode,
  role,
  permissions = [],
  pendingParcelsCount = 0,
}: {
  mode: "client" | "admin";
  role?: string;
  permissions?: string[];
  pendingParcelsCount?: number;
}) {
  const pathname = usePathname();

  const clientItems: BottomItem[] = [
    { label: "Accueil", href: "/client/dashboard", icon: LayoutDashboard },
    {
      label: "Colis",
      href: "/client/colis",
      icon: Package,
      excludePrefix: "/client/colis/nouveau",
    },
    {
      label: "Déclarer",
      href: "/client/colis/nouveau",
      icon: PackagePlus,
      highlight: true,
    },
    { label: "Suivi", href: "/client/expeditions", icon: Ship },
    { label: "Docs", href: "/client/documents", icon: FileText },
  ];

  const adminItemsRaw: BottomItem[] = [
    {
      label: "Accueil",
      href: "/admin/dashboard",
      icon: LayoutDashboard,
      permission: "dashboard:view",
    },
    {
      label: "Colis",
      href: "/admin/colis",
      icon: Package,
      permission: "parcels:read",
      badgeCount: pendingParcelsCount,
    },
    {
      label: "Collectes",
      href: "/admin/collectes",
      icon: MapPin,
      permission: "pickups:read",
    },
    {
      label: "Entrepôt",
      href: "/admin/entrepot",
      icon: Boxes,
      permission: "warehouse:read",
    },
    {
      label: "Conteneurs",
      href: "/admin/conteneurs",
      icon: Container,
      permission: "containers:read",
    },
  ];

  const items =
    mode === "client"
      ? clientItems
      : adminItemsRaw.filter(
          (item) =>
            !item.permission ||
            !role ||
            hasPermission(role, item.permission, permissions)
        );

  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Navigation rapide mobile"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-6px_rgba(15,43,91,0.12)]"
    >
      <div className="mx-auto flex h-16 max-w-lg items-center justify-around px-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.excludePrefix
            ? pathname === item.href ||
              (pathname.startsWith(`${item.href}/`) &&
                !pathname.startsWith(item.excludePrefix))
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

          if (item.highlight) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center -mt-4 touch-manipulation"
              >
                <span
                  className={cn(
                    "flex size-12 items-center justify-center rounded-full shadow-lg transition-transform active:scale-95",
                    active
                      ? "bg-[#0F2B5B] text-white ring-4 ring-sky-100"
                      : "bg-[#F97316] text-white ring-4 ring-white"
                  )}
                >
                  <Icon className="size-5" />
                </span>
                <span className="mt-0.5 text-[10px] font-bold text-[#0F2B5B] whitespace-nowrap">
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl touch-manipulation transition-colors",
                active
                  ? "text-[#0F2B5B] font-bold"
                  : "text-slate-500 hover:text-[#0F2B5B]"
              )}
            >
              <span className="relative">
                <Icon
                  className={cn(
                    "size-5",
                    active ? "text-[#0EA5E9]" : "text-slate-400"
                  )}
                />
                {item.badgeCount && item.badgeCount > 0 ? (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F97316] px-1 text-[9px] font-bold text-white">
                    {item.badgeCount > 99 ? "99+" : item.badgeCount}
                  </span>
                ) : null}
              </span>
              <span className="truncate max-w-full text-[10px] leading-tight whitespace-nowrap">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
