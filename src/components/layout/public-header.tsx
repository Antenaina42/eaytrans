"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ArrowRight, UserCheck } from "lucide-react";
import { useSession } from "next-auth/react";
import { BrandLogo } from "@/components/shared/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { isStaffRole } from "@/lib/permissions";

const NAV_LINKS = [
  { label: "Accueil", mobileLabel: "Accueil", href: "/" },
  { label: "Collectes", mobileLabel: "Programme des collectes", href: "/#collectes" },
  { label: "Services", mobileLabel: "Nos services", href: "/services" },
  { label: "Fonctionnement", mobileLabel: "Comment ça marche ?", href: "/fonctionnement" },
  { label: "Tarifs", mobileLabel: "Nos tarifs", href: "/tarifs" },
  { label: "Suivi", mobileLabel: "Suivi de colis", href: "/suivi" },
  { label: "FAQ", mobileLabel: "FAQ", href: "/faq" },
  { label: "Contact", mobileLabel: "Contact", href: "/contact" },
];

export function PublicHeader({
  companyName = "EAY Trans",
}: {
  companyName?: string;
}) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const transparentMode = isHome && !scrolled;
  const dashboardHref = session?.user
    ? isStaffRole(session.user.role)
      ? "/admin/dashboard"
      : "/client/dashboard"
    : "/connexion";

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-300",
        transparentMode
          ? "bg-slate-950/35 backdrop-blur-md border-b border-white/10"
          : "glass-header border-b border-slate-200/80 shadow-sm"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8 flex-nowrap">
        <BrandLogo companyName={companyName} light={transparentMode} />

        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0 flex-nowrap">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-2 xl:px-2.5 py-1.5 rounded-lg text-[13px] xl:text-sm font-medium transition-colors whitespace-nowrap shrink-0",
                  transparentMode
                    ? active
                      ? "bg-white/15 text-white"
                      : "text-slate-100 hover:text-white hover:bg-white/10"
                    : active
                    ? "bg-sky-50 text-[#0F2B5B] font-semibold"
                    : "text-slate-600 hover:text-[#0F2B5B] hover:bg-slate-100/80"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2 shrink-0 whitespace-nowrap">
          {session?.user ? (
            <Link
              href={dashboardHref}
              className={cn(
                buttonVariants({ size: "default" }),
                "h-9 px-3.5 bg-[#0F2B5B] hover:bg-[#0B2249] text-white shadow-sm whitespace-nowrap shrink-0"
              )}
            >
              <UserCheck className="size-4" />
              Mon espace
            </Link>
          ) : (
            <>
              <Link
                href="/connexion"
                className={cn(
                  buttonVariants({ variant: "outline", size: "default" }),
                  "h-9 px-3 text-xs xl:text-sm whitespace-nowrap shrink-0",
                  transparentMode
                    ? "border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                    : "border-slate-300 text-[#0F2B5B] hover:bg-slate-50"
                )}
              >
                Connexion
              </Link>
              <Link
                href="/inscription"
                className={cn(
                  buttonVariants({ size: "default" }),
                  "h-9 px-3.5 text-xs xl:text-sm bg-[#F97316] hover:bg-[#EA580C] text-white shadow-sm whitespace-nowrap shrink-0"
                )}
              >
                Créer un compte
                <ArrowRight className="size-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu: single line with quick action + drawer trigger */}
        <div className="lg:hidden flex items-center gap-1.5 shrink-0 whitespace-nowrap">
          <Link
            href={session?.user ? dashboardHref : "/connexion"}
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 h-9 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors touch-manipulation",
              transparentMode
                ? "bg-white/15 text-white border border-white/25 hover:bg-white/25"
                : "bg-[#0F2B5B] text-white hover:bg-[#0B2249]"
            )}
          >
            <UserCheck className="size-3.5" />
            <span>{session?.user ? "Espace" : "Connexion"}</span>
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className={cn(
                    "shrink-0 touch-manipulation",
                    transparentMode ? "text-white hover:bg-white/15" : "text-[#0F2B5B]"
                  )}
                  aria-label="Ouvrir le menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-80 bg-white overflow-y-auto">
              <SheetHeader className="border-b pb-4">
                <SheetTitle>
                  <BrandLogo companyName={companyName} />
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-1.5 p-4">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "px-4 py-3 rounded-xl text-base font-medium transition-colors touch-manipulation",
                      pathname === item.href
                        ? "bg-sky-50 text-[#0F2B5B] font-semibold"
                        : "text-slate-700 hover:bg-slate-100"
                    )}
                  >
                    {item.mobileLabel}
                  </Link>
                ))}
                <div className="mt-4 pt-4 border-t flex flex-col gap-2.5">
                  {session?.user ? (
                    <Link
                      href={dashboardHref}
                      onClick={() => setOpen(false)}
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        "w-full h-11 bg-[#0F2B5B] text-white"
                      )}
                    >
                      Accéder à mon espace
                    </Link>
                  ) : (
                    <>
                      <Link
                        href="/connexion"
                        onClick={() => setOpen(false)}
                        className={cn(
                          buttonVariants({ variant: "outline", size: "lg" }),
                          "w-full h-11"
                        )}
                      >
                        Connexion
                      </Link>
                      <Link
                        href="/inscription"
                        onClick={() => setOpen(false)}
                        className={cn(
                          buttonVariants({ size: "lg" }),
                          "w-full h-11 bg-[#F97316] hover:bg-[#EA580C] text-white"
                        )}
                      >
                        Créer un compte
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
