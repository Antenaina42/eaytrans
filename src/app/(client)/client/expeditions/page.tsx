import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar, Container, MapPin, Package, Ship } from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { DemoBadge, ShipmentStatusBadge } from "@/components/shared/status-badge";

export const dynamic = "force-dynamic";

export default async function ClientExpeditionsPage() {
  const user = await getCurrentUser();
  if (!user || !user.clientProfileId) {
    redirect("/connexion");
  }

  const shipments = await prisma.shipment.findMany({
    where: {
      container: {
        parcels: {
          some: {
            parcel: { clientProfileId: user.clientProfileId },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    include: {
      container: {
        include: {
          parcels: {
            where: { parcel: { clientProfileId: user.clientProfileId } },
            include: { parcel: { select: { id: true, reference: true, name: true, status: true } } },
          },
        },
      },
      timeline: { orderBy: { createdAt: "desc" }, take: 4 },
      documents: { where: { isClientVisible: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F2B5B]">
          Mes expéditions maritimes
        </h1>
        <p className="text-sm text-slate-600">
          Suivez les conteneurs maritimes transportant vos colis de France à Madagascar.
        </p>
      </div>

      {shipments.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center space-y-3">
          <Ship className="size-10 text-slate-400 mx-auto" />
          <p className="text-sm text-slate-600">
            Aucun de vos colis n&apos;est actuellement affecté à une expédition maritime.
          </p>
          <p className="text-xs text-slate-500">
            Dès qu&apos;un colis contrôlé est consolidé dans un conteneur, l&apos;expédition apparaîtra ici.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {shipments.map((sh) => (
            <div
              key={sh.id}
              className="surface-card rounded-2xl p-6 sm:p-7 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-[#0F2B5B] bg-slate-100 px-2.5 py-1 rounded-lg border">
                      {sh.reference}
                    </span>
                    <span className="font-mono text-xs font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200 inline-flex items-center gap-1">
                      <Container className="size-3" />
                      {sh.container.containerNumber}
                    </span>
                    <DemoBadge isDemo={sh.isDemo} />
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2 pt-1">
                    <span>Compagnie : {sh.shippingCompany || "CMA CGM"}</span>
                    {sh.billOfLading && (
                      <span>• Connaissement : {sh.billOfLading}</span>
                    )}
                  </div>
                </div>
                <ShipmentStatusBadge status={sh.status} />
              </div>

              {/* Journey details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="rounded-xl bg-slate-50 p-3.5 space-y-1 border">
                  <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <MapPin className="size-3 text-sky-600" /> Liaison portuaire
                  </span>
                  <div className="font-bold text-[#0F2B5B] text-sm">
                    {sh.departurePort || "France"} → {sh.arrivalPort || "Madagascar"}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-3.5 space-y-1 border">
                  <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <Calendar className="size-3 text-sky-600" /> Départ France
                  </span>
                  <div className="font-bold text-slate-800 text-sm">
                    {formatDate(sh.actualDepartureDate || sh.plannedDepartureDate)}
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {sh.actualDepartureDate ? "Départ confirmé" : "Date estimée"}
                  </span>
                </div>

                <div className="rounded-xl bg-slate-50 p-3.5 space-y-1 border">
                  <span className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1">
                    <Calendar className="size-3 text-teal-600" /> Arrivée Madagascar
                  </span>
                  <div className="font-bold text-slate-800 text-sm">
                    {formatDate(sh.actualArrivalDate || sh.plannedArrivalDate)}
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {sh.actualArrivalDate ? "Arrivé au port" : "Arrivée estimée"}
                  </span>
                </div>
              </div>

              {/* Parcels in this shipment */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Package className="size-3.5 text-sky-600" /> Vos colis dans ce conteneur ({sh.container.parcels.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {sh.container.parcels.map((cp) => (
                    <Link
                      key={cp.parcel.id}
                      href={`/client/colis/${cp.parcel.id}`}
                      className="rounded-xl border border-slate-200 bg-white p-3 hover:bg-slate-50 transition-colors flex items-center justify-between"
                    >
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-bold text-[#0F2B5B]">
                          {cp.parcel.reference}
                        </div>
                        <div className="text-xs text-slate-600 truncate">
                          {cp.parcel.name}
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-sky-600 hover:underline shrink-0">
                        Voir →
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
