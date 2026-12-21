import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Bell,
  Boxes,
  CheckCircle2,
  Clock,
  Container,
  Package,
  PackagePlus,
  Ship,
  Truck,
} from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  formatDate,
  formatDateTime,
  formatVolume,
  formatWeight,
  toNumber,
} from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DemoBadge,
  ParcelStatusBadge,
  ShipmentStatusBadge,
} from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ClientDashboardPage() {
  const user = await getCurrentUser();
  if (!user || !user.clientProfileId) {
    redirect("/connexion");
  }

  const [parcels, notifications, activeShipments] = await Promise.all([
    prisma.parcel.findMany({
      where: { clientProfileId: user.clientProfileId },
      orderBy: { createdAt: "desc" },
      include: {
        containerParcel: { include: { container: true } },
      },
    }),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.shipment.findMany({
      where: {
        container: {
          parcels: {
            some: {
              parcel: { clientProfileId: user.clientProfileId },
            },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
      take: 3,
      include: {
        container: {
          include: {
            parcels: {
              where: { parcel: { clientProfileId: user.clientProfileId } },
              include: { parcel: { select: { reference: true, name: true } } },
            },
          },
        },
      },
    }),
  ]);

  const countBy = (statuses: string[]) =>
    parcels.filter((p) => statuses.includes(p.status)).length;

  const stats = [
    {
      label: "Total colis",
      value: parcels.length,
      icon: Package,
      color: "text-[#0F2B5B] bg-slate-100",
    },
    {
      label: "En attente validation",
      value: countBy(["DECLARED", "PENDING_VALIDATION"]),
      icon: Clock,
      color: "text-amber-700 bg-amber-50",
    },
    {
      label: "Acceptés / Collecte",
      value: countBy(["ACCEPTED", "AWAITING_PICKUP", "PICKUP_SCHEDULED", "PICKED_UP"]),
      icon: Truck,
      color: "text-sky-700 bg-sky-50",
    },
    {
      label: "En entrepôt",
      value: countBy(["RECEIVED_AT_WAREHOUSE", "IN_CONTROL", "STORED", "ASSIGNED_TO_CONTAINER"]),
      icon: Boxes,
      color: "text-teal-700 bg-teal-50",
    },
    {
      label: "En cours d'expédition",
      value: countBy(["IN_TRANSIT", "ARRIVED_MADAGASCAR", "AVAILABLE_FOR_PICKUP"]),
      icon: Ship,
      color: "text-indigo-700 bg-indigo-50",
    },
    {
      label: "Livrés",
      value: countBy(["DELIVERED"]),
      icon: CheckCircle2,
      color: "text-emerald-700 bg-emerald-50",
    },
  ];

  return (
    <div className="w-full space-y-8">
      {/* Header banner */}
      <div className="rounded-2xl maritime-gradient text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 shadow-md">
        <div className="space-y-1.5">
          <p className="text-xs uppercase tracking-widest text-sky-300 font-semibold">
            Espace Client Sécurisé
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Bonjour, {user.firstName}
          </h1>
          <p className="text-sm text-slate-200/90 max-w-xl">
            Suivez vos expéditions France → Madagascar, gérez vos enlèvements et téléchargez vos justificatifs officiels.
          </p>
        </div>
        <Link
          href="/client/colis/nouveau"
          className={cn(
            buttonVariants({ size: "lg" }),
            "bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold shrink-0 shadow"
          )}
        >
          <PackagePlus className="size-4 mr-2" />
          Déclarer un nouveau colis
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="surface-card rounded-2xl p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className={cn("p-2 rounded-xl", item.color)}>
                  <Icon className="size-4" />
                </span>
              </div>
              <div>
                <div className="text-2xl font-extrabold text-[#0F2B5B]">
                  {item.value}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{item.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Shipment tracking card */}
        <div className="lg:col-span-7 surface-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#0F2B5B] flex items-center gap-2">
                <Ship className="size-5 text-sky-500" />
                Suivi de vos expéditions maritimes
              </h2>
              <p className="text-xs text-slate-500">
                Conteneurs transportant actuellement vos marchandises
              </p>
            </div>
            <Link
              href="/client/expeditions"
              className="text-xs font-semibold text-sky-600 hover:underline inline-flex items-center gap-1"
            >
              Tout voir <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {activeShipments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-sm text-slate-500">
              Aucun de vos colis n&apos;est encore affecté à une expédition maritime.
            </div>
          ) : (
            <div className="space-y-3">
              {activeShipments.map((sh) => (
                <div
                  key={sh.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0F2B5B] bg-white px-2.5 py-1 rounded-lg border">
                        <Container className="size-3.5 text-sky-600" />
                        {sh.container.containerNumber}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">
                        {sh.reference}
                      </span>
                      <DemoBadge isDemo={sh.isDemo} />
                    </div>
                    <ShipmentStatusBadge status={sh.status} />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                    <div>
                      <span className="text-slate-400 block">Trajet</span>
                      <span className="font-medium text-slate-800">
                        {sh.departurePort || "France"} → {sh.arrivalPort || "Madagascar"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Départ prévu / réel</span>
                      <span className="font-medium text-slate-800">
                        {formatDate(sh.actualDepartureDate || sh.plannedDepartureDate)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Vos colis inclus</span>
                      <span className="font-semibold text-[#0F2B5B]">
                        {sh.container.parcels.length} colis
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notifications card */}
        <div className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#0F2B5B] flex items-center gap-2">
              <Bell className="size-5 text-[#F97316]" />
              Dernières notifications
            </h2>
            <Link
              href="/client/notifications"
              className="text-xs font-semibold text-sky-600 hover:underline"
            >
              Historique
            </Link>
          </div>

          {notifications.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              Aucune notification récente.
            </p>
          ) : (
            <div className="space-y-2.5">
              {notifications.map((n) => (
                <Link
                  key={n.id}
                  href={n.link || "/client/notifications"}
                  className={cn(
                    "block rounded-xl border p-3 transition-colors",
                    n.isRead
                      ? "border-slate-200 bg-white hover:bg-slate-50"
                      : "border-sky-200 bg-sky-50/70 hover:bg-sky-50"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F2B5B]">{n.title}</span>
                    {!n.isRead && (
                      <span className="size-2 rounded-full bg-[#F97316] shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{n.message}</p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    {formatDateTime(n.createdAt)}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent parcels */}
      <div className="surface-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0F2B5B]">
              Dernières opérations sur vos colis
            </h2>
            <p className="text-xs text-slate-500">
              Vos 6 colis les plus récents
            </p>
          </div>
          <Link
            href="/client/colis"
            className="text-xs font-semibold text-sky-600 hover:underline inline-flex items-center gap-1"
          >
            Voir tous mes colis <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {parcels.length === 0 ? (
          <div className="rounded-xl border border-dashed p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Vous n&apos;avez pas encore déclaré de colis.
            </p>
            <Button
              render={<Link href="/client/colis/nouveau" />}
              className="bg-[#F97316] hover:bg-[#EA580C] text-white"
            >
              Déclarer mon premier colis
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-4">Référence</th>
                  <th className="py-2.5 pr-4">Désignation</th>
                  <th className="py-2.5 pr-4">Poids / Volume</th>
                  <th className="py-2.5 pr-4">Statut</th>
                  <th className="py-2.5 text-right">Fiche</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {parcels.slice(0, 6).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-4 font-mono text-xs font-bold text-[#0F2B5B]">
                      <div className="flex items-center gap-1.5">
                        {p.reference}
                        <DemoBadge isDemo={p.isDemo} />
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-900">{p.name}</div>
                      <div className="text-[11px] text-slate-500">
                        Déclaré le {formatDate(p.createdAt)}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs text-slate-600">
                      {formatWeight(toNumber(p.actualWeightKg ?? p.weightKg))} •{" "}
                      {formatVolume(toNumber(p.actualVolumeM3 ?? p.volumeM3))}
                    </td>
                    <td className="py-3 pr-4">
                      <ParcelStatusBadge status={p.status} />
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/client/colis/${p.id}`}
                        className="text-xs font-semibold text-sky-600 hover:underline"
                      >
                        Détails →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
