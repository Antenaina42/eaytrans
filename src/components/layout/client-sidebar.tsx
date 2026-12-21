"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  FileText,
  LayoutDashboard,
  Package,
  PackagePlus,
  Ship,
  Truck,
  User,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";

const CLIENT_NAV = [
  { label: "Tableau de bord", href: "/client/dashboard", icon: LayoutDashboard },
  { label: "Mes colis", href: "/client/colis", icon: Package },
  { label: "Déclarer un colis", href: "/client/colis/nouveau", icon: PackagePlus },
  { label: "Mes collectes", href: "/client/collectes", icon: Truck },
  { label: "Mes expéditions", href: "/client/expeditions", icon: Ship },
  { label: "Documents", href: "/client/documents", icon: FileText },
  { label: "Notifications", href: "/client/notifications", icon: Bell },
  { label: "Mon profil", href: "/client/profil", icon: User },
];

export function ClientSidebarNav({
  unreadCount = 0,
  onNavigate,
}: {
  unreadCount?: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-[#091B3A] text-slate-200">
      <div className="flex h-16 items-center px-5 border-b border-white/10">
        <BrandLogo href="/client/dashboard" light />
      </div>

      <div className="px-4 py-3">
        <span className="text-[11px] font-semibold uppercase tracking-widest text-sky-300/70">
          Espace Client
        </span>
      </div>

      <nav className="flex-1 space-y-1 px-3 overflow-y-auto">
        {CLIENT_NAV.map((item) => {
          const active =
            item.href === "/client/colis"
              ? pathname === "/client/colis" ||
                (pathname.startsWith("/client/colis/") &&
                  pathname !== "/client/colis/nouveau")
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-sky-500/20 text-white border border-sky-400/30 shadow-sm"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={cn(
                    "size-4",
                    active ? "text-sky-400" : "text-slate-400"
                  )}
                />
                {item.label}
              </span>
              {item.href === "/client/notifications" && unreadCount > 0 && (
                <span className="rounded-full bg-[#F97316] px-2 py-0.5 text-[11px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center justify-center rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-white/10 transition-colors"
        >
          Retour au site public
        </Link>
      </div>
    </div>
  );
}

export function ClientSidebar({ unreadCount = 0 }: { unreadCount?: number }) {
  return (
    <aside className="hidden lg:block w-68 shrink-0 border-r border-slate-200/80">
      <div className="sticky top-0 h-screen">
        <ClientSidebarNav unreadCount={unreadCount} />
      </div>
    </aside>
  );
}
