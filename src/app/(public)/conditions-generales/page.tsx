import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Conditions générales",
};

export const dynamic = "force-dynamic";

export default async function ConditionsGeneralesPage() {
  const settings = await prisma.companySettings.findFirst().catch(() => null);

  return (
    <div className="pt-28 pb-20 bg-[#F8FAFC] min-h-[80vh]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="surface-card rounded-2xl p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 border-b pb-5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-sky-50 text-[#0F2B5B]">
              <FileText className="size-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2B5B]">
                Conditions Générales de Vente et de Transport
              </h1>
              <p className="text-xs text-slate-500">
                {settings?.companyName || "Exportation Plateforme"} — Liaison maritime France → Madagascar
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
            {settings?.termsOfService && (
              <p className="rounded-xl bg-slate-50 border p-4 font-medium text-slate-800">
                {settings.termsOfService}
              </p>
            )}
            <h2 className="text-base font-bold text-[#0F2B5B] pt-2">
              1. Objet et champ d&apos;application
            </h2>
            <p>
              Les présentes conditions régissent les prestations de collecte, réception en entrepôt, stockage temporaire, groupage en conteneur maritime et acheminement vers Madagascar assurées par {settings?.companyName || "Exportation Plateforme"}.
            </p>
            <h2 className="text-base font-bold text-[#0F2B5B] pt-2">
              2. Déclaration, pesée et mesurage réel
            </h2>
            <p>
              Le client renseigne les dimensions et le poids estimatifs lors de la déclaration en ligne. Lors de l&apos;arrivée physique en entrepôt France, nos agents effectuent un contrôle et une mesure certifiée faisant foi pour la facturation et le calcul de capacité conteneur.
            </p>
            <h2 className="text-base font-bold text-[#0F2B5B] pt-2">
              3. Marchandises autorisées &amp; emballage
            </h2>
            <p>
              Le client s&apos;engage à ne remettre aucune marchandise prohibée, dangereuse ou périssable non autorisée au transport maritime international, et à fournir un emballage adapté à la manutention portuaire.
            </p>
            <h2 className="text-base font-bold text-[#0F2B5B] pt-2">
              4. Mentions légales
            </h2>
            <p className="text-slate-600">
              {settings?.legalNotice ||
                `${settings?.companyName || "Exportation Plateforme"} — ${
                  settings?.warehouseAddress || "France"
                }${settings?.registrationNumber ? ` • SIRET ${settings.registrationNumber}` : ""}`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
