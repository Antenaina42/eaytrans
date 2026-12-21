"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Bell, LogOut, Menu, PackagePlus, Search, Settings, User, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { USER_ROLE_META } from "@/lib/constants";
import type { UserRole } from "@/types";
import { ClientSidebarNav } from "@/components/layout/client-sidebar";
import { AdminSidebarNav } from "@/components/layout/admin-sidebar";

export function DashboardHeader({
  mode,
  user,
  unreadCount = 0,
  pendingParcelsCount = 0,
}: {
  mode: "client" | "admin";
  user: {
    firstName: string;
    lastName: string;
    email: string;
    role: UserRole;
    permissions?: string[];
  };
  unreadCount?: number;
  pendingParcelsCount?: number;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const initials = `${user.firstName?.[0] ?? "U"}${
    user.lastName?.[0] ?? ""
  }`.toUpperCase();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    setMobileSearchOpen(false);
    if (mode === "admin") {
      router.push(`/admin/colis?q=${encodeURIComponent(q)}`);
    } else {
      router.push(`/client/colis?q=${encodeURIComponent(q)}`);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="flex h-14 sm:h-16 items-center justify-between gap-2 px-3 sm:px-6 flex-nowrap">
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          <div className="lg:hidden shrink-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button variant="ghost" size="icon" aria-label="Menu" className="touch-manipulation" />
                }
              >
                <Menu className="size-5 text-[#0F2B5B]" />
              </SheetTrigger>
              <SheetContent side="left" className="w-[82vw] max-w-72 p-0 bg-[#081733] border-r-0">
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                {mode === "client" ? (
                  <ClientSidebarNav
                    unreadCount={unreadCount}
                    onNavigate={() => setMobileOpen(false)}
                  />
                ) : (
                  <AdminSidebarNav
                    role={user.role}
                    permissions={user.permissions ?? []}
                    pendingParcelsCount={pendingParcelsCount}
                    unreadNotificationsCount={unreadCount}
                    onNavigate={() => setMobileOpen(false)}
                  />
                )}
              </SheetContent>
            </Sheet>
          </div>

          <Link
            href={mode === "admin" ? "/admin/dashboard" : "/client/dashboard"}
            className="lg:hidden text-sm font-extrabold tracking-tight text-[#0F2B5B] whitespace-nowrap truncate"
          >
            EAY Trans
          </Link>

          <form onSubmit={handleSearch} className="relative max-w-md flex-1 hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                mode === "admin"
                  ? "Rechercher une référence colis, un client..."
                  : "Rechercher un colis par référence ou nom..."
              }
              className="pl-9 h-9 bg-slate-50 border-slate-200 focus-visible:bg-white"
            />
          </form>
        </div>

        <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
          <button
            type="button"
            onClick={() => setMobileSearchOpen((v) => !v)}
            className="sm:hidden flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 touch-manipulation"
            aria-label="Rechercher"
          >
            {mobileSearchOpen ? <X className="size-4" /> : <Search className="size-4" />}
          </button>

          {mode === "client" && (
            <Link
              href="/client/colis/nouveau"
              className="sm:hidden inline-flex items-center gap-1 rounded-lg bg-[#F97316] px-2.5 h-9 text-xs font-bold text-white shadow-xs whitespace-nowrap touch-manipulation"
            >
              <PackagePlus className="size-3.5" />
              <span>Colis</span>
            </Link>
          )}

          <Link
            href={mode === "admin" ? "/admin/notifications" : "/client/notifications"}
            className="relative flex size-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-[#0F2B5B] transition-colors shrink-0 touch-manipulation"
            aria-label="Notifications"
          >
            <Bell className="size-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-[#F97316] text-[10px] font-bold text-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2 sm:px-2.5 py-1.5 hover:bg-slate-50 transition-colors text-left shrink-0 touch-manipulation"
                />
              }
            >
              <Avatar className="size-7">
                <AvatarFallback className="bg-[#0F2B5B] text-white text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block leading-tight">
                <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-[10px] text-slate-500 whitespace-nowrap">
                  {USER_ROLE_META[user.role]?.label ?? user.role}
                </div>
              </div>
            </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                <div className="text-xs font-semibold text-slate-900">
                  {user.firstName} {user.lastName}
                </div>
                <div className="text-[11px] font-normal text-slate-500 truncate">
                  {user.email}
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() =>
                router.push(
                  mode === "admin" ? "/admin/parametres" : "/client/profil"
                )
              }
            >
              {mode === "admin" ? (
                <>
                  <Settings className="size-4 mr-2" /> Paramètres
                </>
              ) : (
                <>
                  <User className="size-4 mr-2" /> Mon profil
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => signOut({ callbackUrl: "/connexion" })}
            >
              <LogOut className="size-4 mr-2" /> Déconnexion
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="sm:hidden border-t border-slate-100 bg-white px-3 py-2.5">
          <form onSubmit={handleSearch} className="relative flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
                placeholder={
                  mode === "admin"
                    ? "Référence colis ou client..."
                    : "Référence ou nom de colis..."
                }
                className="pl-9 h-10 bg-slate-50 border-slate-200 focus-visible:bg-white text-sm"
              />
            </div>
            <Button type="submit" size="sm" className="h-10 px-3 bg-[#0F2B5B] text-white shrink-0">
              OK
            </Button>
          </form>
        </div>
      )}
    </header>
  );
}
