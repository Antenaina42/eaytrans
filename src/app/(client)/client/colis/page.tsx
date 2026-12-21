import Link from "next/link";
import { redirect } from "next/navigation";
import { PackagePlus } from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { toNumber } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ClientParcelsTable } from "@/components/client/client-parcels-table";

export const dynamic = "force-dynamic";

export default async function ClientColisPage() {
  const user = await getCurrentUser();
  if (!user || !user.clientProfileId) {
    redirect("/connexion");
  }

  const rawParcels = await prisma.parcel.findMany({
    where: { clientProfileId: user.clientProfileId },
    orderBy: { createdAt: "desc" },
  });

  const parcels = rawParcels.map((p) => ({
    id: p.id,
    reference: p.reference,
    name: p.name,
    createdAt: p.createdAt.toISOString(),
    weightKg: toNumber(p.weightKg),
    volumeM3: toNumber(p.volumeM3),
    actualWeightKg: p.actualWeightKg !== null ? toNumber(p.actualWeightKg) : null,
    actualVolumeM3: p.actualVolumeM3 !== null ? toNumber(p.actualVolumeM3) : null,
    receptionMode: p.receptionMode,
    status: p.status,
    isDemo: p.isDemo,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2B5B]">Mes colis</h1>
          <p className="text-sm text-slate-600">
            Consultez l&apos;état, les dimensions et l&apos;historique de chacun de vos colis.
          </p>
        </div>
        <Link
          href="/client/colis/nouveau"
          className={cn(
            buttonVariants({ size: "lg" }),
            "bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold"
          )}
        >
          <PackagePlus className="size-4 mr-2" />
          Déclarer un colis
        </Link>
      </div>

      <ClientParcelsTable parcels={parcels} />
    </div>
  );
}
