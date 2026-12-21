import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar, MapPin, Phone, Truck, PackagePlus } from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { PickupStatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ClientCollectesPage() {
  const user = await getCurrentUser();
  if (!user || !user.clientProfileId) {
    redirect("/connexion");
  }

  const pickups = await prisma.pickupRequest.findMany({
    where: { parcel: { clientProfileId: user.clientProfileId } },
    orderBy: { createdAt: "desc" },
    include: {
      parcel: { select: { id: true, reference: true, name: true, status: true } },
      assignments: {
        include: { agent: { select: { firstName: true, lastName: true, phone: true } } },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2B5B]">
            Mes demandes de collecte
          </h1>
          <p className="text-sm text-slate-600">
            Suivi des enlèvements de vos colis à domicile en France métropolitaine.
          </p>
        </div>
        <Link
          href="/client/colis/nouveau"
          className={cn(
            buttonVariants({ size: "default" }),
            "bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold"
          )}
        >
          <PackagePlus className="size-4 mr-2" /> Demander une collecte
        </Link>
      </div>

      {pickups.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center space-y-3">
          <Truck className="size-10 text-slate-400 mx-auto" />
          <p className="text-sm text-slate-600">
            Vous n&apos;avez aucune demande d&apos;enlèvement en cours.
          </p>
          <Link
            href="/client/colis/nouveau"
            className={cn(
              buttonVariants({ size: "default" }),
              "bg-[#0F2B5B] hover:bg-[#0B2249] text-white"
            )}
          >
            Déclarer un colis avec collecte
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pickups.map((p) => {
            const assignment = p.assignments[0];
            return (
              <div
                key={p.id}
                className="surface-card rounded-2xl p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b pb-3">
                    <div>
                      <span className="font-mono text-xs font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                        {p.parcel.reference}
                      </span>
                      <h3 className="text-base font-bold text-[#0F2B5B] mt-1">
                        {p.parcel.name}
                      </h3>
                    </div>
                    <PickupStatusBadge status={p.status} />
                  </div>

                  <div className="space-y-2 text-xs text-slate-600">
                    <div className="flex items-start gap-2">
                      <MapPin className="size-4 text-sky-600 shrink-0 mt-0.5" />
                      <span>
                        {p.address}
                        {p.address2 ? ` (${p.address2})` : ""}, {p.postalCode} {p.city}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="size-4 text-sky-600 shrink-0" />
                      <span>
                        Date souhaitée : {formatDate(p.preferredDate)} •{" "}
                        {p.preferredSlot || "Créneau standard"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="size-4 text-sky-600 shrink-0" />
                      <span>
                        Contact : {p.contactName} ({p.contactPhone})
                      </span>
                    </div>
                  </div>

                  {assignment && (
                    <div className="rounded-xl bg-slate-50 border p-3 text-xs text-slate-700 space-y-1">
                      <span className="font-semibold text-[#0F2B5B] block">
                        Chauffeur affecté
                      </span>
                      <p>
                        {assignment.agent.firstName} {assignment.agent.lastName}{" "}
                        {assignment.agent.phone ? `(${assignment.agent.phone})` : ""}
                      </p>
                      {assignment.comment && (
                        <p className="text-[11px] text-slate-500 italic">
                          « {assignment.comment} »
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    Demandé le {formatDate(p.createdAt)}
                  </span>
                  <Link
                    href={`/client/colis/${p.parcel.id}`}
                    className="font-semibold text-sky-600 hover:underline"
                  >
                    Voir la fiche colis →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
