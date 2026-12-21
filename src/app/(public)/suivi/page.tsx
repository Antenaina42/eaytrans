import type { Metadata } from "next";
import { TrackingLookup } from "@/components/landing/tracking-lookup";

export const metadata: Metadata = {
  title: "Suivi de colis",
};

export default async function SuiviPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;

  return (
    <div className="pt-28 pb-20 bg-[#F8FAFC] min-h-[85vh]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
            Traçabilité Officielle
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F2B5B]">
            Suivi de vos colis en temps réel
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Consultez l&apos;historique réel enregistré par nos équipes logistiques en France et à Madagascar. Aucune position fictive : uniquement les jalons validés.
          </p>
        </div>

        <TrackingLookup initialRef={ref || ""} />
      </div>
    </div>
  );
}
