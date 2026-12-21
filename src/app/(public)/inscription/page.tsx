import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Boxes, CheckCircle2, Globe } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Créer un compte",
};

export const dynamic = "force-dynamic";

export default async function InscriptionPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect(isStaffRole(user.role) ? "/admin/dashboard" : "/client/dashboard");
  }

  return (
    <div className="min-h-screen pt-24 pb-16 bg-[#F8FAFC]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 bg-white">
          <div className="lg:col-span-5 relative maritime-gradient text-white p-8 sm:p-10 flex flex-col justify-between overflow-hidden">
            <img
              src="/images/warehouse-france.jpg"
              alt="Entrepôt logistique Exportation Plateforme"
              className="absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
            />
            <div className="relative z-10 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-sky-200 border border-white/15">
                <Globe className="size-3.5 text-sky-400" />
                Ouverture d&apos;espace expéditeur
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                Expédiez vos colis vers Madagascar en toute sérénité
              </h1>
              <p className="text-sm text-slate-200/90 leading-relaxed">
                Particuliers et professionnels : créez votre compte en 1 minute pour déclarer vos colis, demander un enlèvement à domicile ou obtenir un numéro de dépôt entrepôt.
              </p>
            </div>

            <div className="relative z-10 space-y-3 pt-8 border-t border-white/15 text-xs text-slate-200">
              <div className="flex items-center gap-2">
                <Boxes className="size-4 text-sky-400 shrink-0" />
                <span>Suivi détaillé du dépôt en France à la remise à Madagascar</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                <span>Reçus de dépôt, bons de réception et factures PDF inclus</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-10">
            <div className="space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#0F2B5B]">
                  Créer un compte client
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Votre espace personnel sécurisé sera immédiatement accessible.
                </p>
              </div>
              <RegisterForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
