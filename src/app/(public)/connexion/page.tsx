import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Ship, ShieldCheck, CheckCircle2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Connexion",
};

export const dynamic = "force-dynamic";

export default async function ConnexionPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect(isStaffRole(user.role) ? "/admin/dashboard" : "/client/dashboard");
  }

  const { callbackUrl } = await searchParams;

  return (
    <div className="min-h-screen pt-24 pb-16 bg-[#F8FAFC] flex items-center">
      <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 bg-white">
          {/* Left visual panel */}
          <div className="lg:col-span-5 relative maritime-gradient text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
            <img
              src="/images/hero-port.jpg"
              alt="Port maritime et conteneurs"
              className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
            />
            <div className="relative z-10 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-sky-200 border border-white/15">
                <Ship className="size-3.5 text-sky-400" />
                Liaison France → Madagascar
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Accédez à votre plateforme logistique maritime
              </h1>
              <p className="text-sm text-slate-200/90 leading-relaxed">
                Déclarez vos colis, planifiez vos enlèvements en France, téléchargez vos justificatifs et suivez vos conteneurs jusqu&apos;à Madagascar.
              </p>
            </div>

            <div className="relative z-10 space-y-3 pt-8 border-t border-white/15 text-xs text-slate-200">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-sky-400 shrink-0" />
                <span>Calcul instantané du volume en m³ et devis transparent</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-sky-400 shrink-0" />
                <span>Chronologie réelle validée à chaque étape logistique</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-emerald-400 shrink-0" />
                <span>Isolation stricte et sécurisée des données clients</span>
              </div>
            </div>
          </div>

          {/* Right form panel */}
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12">
            <div className="max-w-md mx-auto space-y-6">
              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold text-[#0F2B5B]">Connexion</h2>
                <p className="text-sm text-slate-600">
                  Entrez vos identifiants pour accéder à votre espace client ou administrateur.
                </p>
              </div>
              <LoginForm callbackUrl={callbackUrl} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
