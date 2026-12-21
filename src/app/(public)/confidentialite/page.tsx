import type { Metadata } from "next";
import prisma from "@/lib/prisma";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
};

export const dynamic = "force-dynamic";

export default async function ConfidentialitePage() {
  const settings = await prisma.companySettings.findFirst().catch(() => null);

  return (
    <div className="pt-28 pb-20 bg-[#F8FAFC] min-h-[80vh]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="surface-card rounded-2xl p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 border-b pb-5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2B5B]">
                Politique de Confidentialité &amp; RGPD
              </h1>
              <p className="text-xs text-slate-500">
                Protection des données personnelles — {settings?.companyName || "Exportation Plateforme"}
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
            {settings?.privacyPolicy && (
              <p className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 font-medium text-emerald-950">
                {settings.privacyPolicy}
              </p>
            )}
            <h2 className="text-base font-bold text-[#0F2B5B] pt-2">
              1. Données collectées
            </h2>
            <p>
              Nous collectons uniquement les données strictement nécessaires à la prise en charge logistique, l&apos;enlèvement à domicile, la facturation et le dédouanement de vos colis (identité, coordonnées, adresses d&apos;enlèvement, contenu déclaré des colis).
            </p>
            <h2 className="text-base font-bold text-[#0F2B5B] pt-2">
              2. Cloisonnement et sécurité
            </h2>
            <p>
              Chaque compte client est strictement isolé. Aucun client ne peut consulter les colis, factures ou documents d&apos;un autre client. Les mots de passe sont chiffrés via bcrypt et les accès administratifs sont contrôlés par rôles et permissions.
            </p>
            <h2 className="text-base font-bold text-[#0F2B5B] pt-2">
              3. Vos droits RGPD
            </h2>
            <p>
              Conformément au Règlement (UE) 2016/679, vous disposez d&apos;un droit d&apos;accès, de rectification, de portabilité et d&apos;effacement de vos données. Vous pouvez exercer ces droits depuis votre profil ou en écrivant à{" "}
              <a
                href={`mailto:${settings?.email || "contact@exportation-plateforme.fr"}`}
                className="font-semibold text-[#0F2B5B] underline"
              >
                {settings?.email || "contact@exportation-plateforme.fr"}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
