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
  { label: "Accueil", href: "/" },
  { label: "Programme collectes", href: "/#collectes" },
  { label: "Nos services", href: "/services" },
  { label: "Comment ça marche ?", href: "/fonctionnement" },
  { label: "Nos tarifs", href: "/tarifs" },
  { label: "Suivi de colis", href: "/suivi" },
  { label: "FAQ", href: "/faq" },
  { label: "Contact", href: "/contact" },
];

export function PublicHeader({
  companyName = "Exportation Plateforme",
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
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo companyName={companyName} light={transparentMode} />

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-colors",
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

        <div className="hidden lg:flex items-center gap-2.5">
          {session?.user ? (
            <Link
              href={dashboardHref}
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-[#0F2B5B] hover:bg-[#0B2249] text-white shadow-sm"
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
                  buttonVariants({ variant: "outline", size: "lg" }),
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
                  buttonVariants({ size: "lg" }),
                  "bg-[#F97316] hover:bg-[#EA580C] text-white shadow-sm"
                )}
              >
                Créer un compte
                <ArrowRight className="size-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu */}
        <div className="lg:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className={cn(
                    transparentMode ? "text-white hover:bg-white/15" : "text-[#0F2B5B]"
                  )}
                  aria-label="Ouvrir le menu"
                />
              }
            >
              <Menu className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-80 bg-white">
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
                      "px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      pathname === item.href
                        ? "bg-sky-50 text-[#0F2B5B] font-semibold"
                        : "text-slate-700 hover:bg-slate-100"
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="mt-4 pt-4 border-t flex flex-col gap-2.5">
                  {session?.user ? (
                    <Link
                      href={dashboardHref}
                      onClick={() => setOpen(false)}
                      className={cn(
                        buttonVariants({ size: "lg" }),
                        "w-full bg-[#0F2B5B] text-white"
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
                          "w-full"
                        )}
                      >
                        Connexion
                      </Link>
                      <Link
                        href="/inscription"
                        onClick={() => setOpen(false)}
                        className={cn(
                          buttonVariants({ size: "lg" }),
                          "w-full bg-[#F97316] hover:bg-[#EA580C] text-white"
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
