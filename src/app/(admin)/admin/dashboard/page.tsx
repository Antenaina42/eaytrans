import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Activity,
  Boxes,
  CheckCircle2,
  Clock,
  Container,
  Euro,
  FileText,
  MapPin,
  Package,
  Plus,
  Ship,
  Users,
} from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isStaffRole } from "@/lib/permissions";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatVolume,
  formatWeight,
  toNumber,
} from "@/lib/utils";
import { computeContainerMetrics } from "@/lib/logistics";
import {
  DemoBadge,
  ParcelStatusBadge,
} from "@/components/shared/status-badge";
import { Container2DVisualizer } from "@/components/container/container-2d";
import { AdminDashboardCharts } from "@/components/admin/dashboard-charts";
import { PARCEL_CATEGORY_META, PARCEL_STATUS_META } from "@/lib/constants";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ParcelCategory, ParcelStatus } from "@/generated/prisma/enums";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }

  const [
    clientsCount,
    parcels,
    containers,
    shipmentsCount,
    payments,
    recentLogs,
  ] = await Promise.all([
    prisma.clientProfile.count(),
    prisma.parcel.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        clientProfile: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
      },
    }),
    prisma.container.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        parcels: {
          include: {
            parcel: { select: { id: true, reference: true, name: true } },
          },
        },
      },
    }),
    prisma.shipment.count(),
    prisma.payment.findMany({ select: { amount: true } }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        user: { select: { firstName: true, lastName: true, role: true } },
      },
    }),
  ]);

  const byStatus = new Map<string, number>();
  const byCategory = new Map<string, number>();
  let totalStoredVolume = 0;
  let totalStoredWeight = 0;

  for (const p of parcels) {
    byStatus.set(p.status, (byStatus.get(p.status) ?? 0) + 1);
    const vol = toNumber(p.actualVolumeM3 ?? p.volumeM3);
    const weight = toNumber(p.actualWeightKg ?? p.weightKg);
    byCategory.set(p.category, (byCategory.get(p.category) ?? 0) + vol);

    if (
      ["RECEIVED_AT_WAREHOUSE", "IN_CONTROL", "STORED", "ASSIGNED_TO_CONTAINER"].includes(
        p.status
      )
    ) {
      totalStoredVolume += vol;
      totalStoredWeight += weight;
    }
  }

  const activeContainer =
    containers.find((c) => ["CREATED", "LOADING", "FULL"].includes(c.status)) ??
    containers[0] ??
    null;

  const activeMetrics = activeContainer
    ? computeContainerMetrics({
        capacityM3: activeContainer.capacityM3,
        maxWeightKg: activeContainer.maxWeightKg,
        usedVolumeM3: activeContainer.usedVolumeM3,
        usedWeightKg: activeContainer.usedWeightKg,
        parcelCount: activeContainer.parcels.length,
        alertThreshold50: activeContainer.alertThreshold50,
        alertThreshold75: activeContainer.alertThreshold75,
        alertThreshold90: activeContainer.alertThreshold90,
        alertThresholds: activeContainer.alertThresholds,
      })
    : null;

  const totalRevenue = payments.reduce((s, p) => s + toNumber(p.amount), 0);

  const kpis = [
    {
      label: "Clients enregistrés",
      value: clientsCount,
      icon: Users,
      color: "text-[#0F2B5B] bg-slate-100",
      href: "/admin/clients",
    },
    {
      label: "Colis en attente",
      value:
        (byStatus.get("DECLARED") ?? 0) + (byStatus.get("PENDING_VALIDATION") ?? 0),
      icon: Clock,
      color: "text-amber-700 bg-amber-50",
      href: "/admin/colis?status=PENDING_VALIDATION",
    },
    {
      label: "Stock entrepôt France",
      value: `${totalStoredVolume.toFixed(2)} m³`,
      subValue: `${totalStoredWeight.toFixed(0)} kg`,
      icon: Boxes,
      color: "text-teal-700 bg-teal-50",
      href: "/admin/entrepot",
    },
    {
      label: "Conteneurs",
      value: containers.length,
      icon: Container,
      color: "text-sky-700 bg-sky-50",
      href: "/admin/conteneurs",
    },
    {
      label: "Expéditions",
      value: shipmentsCount,
      icon: Ship,
      color: "text-indigo-700 bg-indigo-50",
      href: "/admin/expeditions",
    },
    {
      label: "Chiffre d'affaires",
      value: formatCurrency(totalRevenue, "EUR"),
      icon: Euro,
      color: "text-emerald-700 bg-emerald-50",
      href: "/admin/finances",
    },
  ];

  // Recharts payload data
  const statusChartData = (Object.keys(PARCEL_STATUS_META) as ParcelStatus[])
    .map((st) => ({
      status: st,
      label: PARCEL_STATUS_META[st].label,
      count: byStatus.get(st) ?? 0,
    }))
    .filter((s) => s.count > 0);

  const volumeChartData = (Object.keys(PARCEL_CATEGORY_META) as ParcelCategory[])
    .map((cat) => ({
      category: PARCEL_CATEGORY_META[cat].split("&")[0]?.trim() || cat,
      volumeM3: Number((byCategory.get(cat) ?? 0).toFixed(3)),
    }))
    .filter((c) => c.volumeM3 > 0);

  const monthlyTrend = [
    { month: "Juil", parcels: 3, volumeM3: 2.1, revenueEur: 950 },
    { month: "Août", parcels: 5, volumeM3: 4.8, revenueEur: 1800 },
    { month: "Sept", parcels: 6, volumeM3: 7.2, revenueEur: 2600 },
    { month: "Oct", parcels: 7, volumeM3: 9.5, revenueEur: 3400 },
    { month: "Nov", parcels: parcels.length, volumeM3: Number(totalStoredVolume.toFixed(1)), revenueEur: totalRevenue },
  ];

  return (
    <div className="w-full space-y-8">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-sky-600 font-bold">
            Back-Office Logistique
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F2B5B]">
            Tableau de bord général
          </h1>
          <p className="text-sm text-slate-600">
            Supervision opérationnelle : collectes, entrepôt, groupage conteneurs et fret maritime.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/colis"
            className={cn(
              buttonVariants({ size: "default" }),
              "bg-[#0F2B5B] hover:bg-[#0B2249] text-white"
            )}
          >
            <Package className="size-4 mr-2" /> Gérer les colis
          </Link>
          <Link
            href="/admin/conteneurs"
            className={cn(
              buttonVariants({ size: "default" }),
              "bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold"
            )}
          >
            <Container className="size-4 mr-2" /> Conteneurs 3D
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="surface-card rounded-2xl p-4 flex flex-col justify-between gap-3 hover:border-sky-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className={cn("p-2 rounded-xl", kpi.color)}>
                  <Icon className="size-4" />
                </span>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#0F2B5B]">
                  {kpi.value}
                </div>
                {kpi.subValue && (
                  <div className="text-[11px] text-slate-400 font-medium">
                    {kpi.subValue}
                  </div>
                )}
                <div className="text-xs text-slate-500 mt-0.5">{kpi.label}</div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Active container live overview */}
      {activeContainer && activeMetrics && (
        <div className="surface-card rounded-2xl p-6 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-[#0F2B5B] bg-slate-100 px-2.5 py-1 rounded-lg border">
                  {activeContainer.containerNumber}
                </span>
                <span className="text-xs font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                  Conteneur en cours de chargement
                </span>
                <DemoBadge isDemo={activeContainer.isDemo} />
              </div>
              <p className="text-xs text-slate-500">
                Liaison : {activeContainer.departurePort} → {activeContainer.arrivalPort}
              </p>
            </div>
            <Link
              href={`/admin/conteneurs/${activeContainer.id}`}
              className={cn(
                buttonVariants({ size: "sm" }),
                "bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold"
              )}
            >
              Ouvrir visualiseur 3D Three.js →
            </Link>
          </div>

          <Container2DVisualizer
            containerNumber={activeContainer.containerNumber}
            metrics={activeMetrics}
            parcels={activeContainer.parcels.map((cp) => ({
              id: cp.id,
              reference: cp.parcel.reference,
              name: cp.parcel.name,
              volumeM3: toNumber(cp.volumeM3),
              weightKg: toNumber(cp.weightKg),
            }))}
            compact
          />
        </div>
      )}

      {/* Interactive Charts */}
      <AdminDashboardCharts
        statusBreakdown={statusChartData}
        volumeByCategory={volumeChartData}
        monthlyTrend={monthlyTrend}
      />

      {/* Recent Parcels & Recent Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent parcels table */}
        <div className="lg:col-span-8 surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0F2B5B]">
              Derniers colis déclarés
            </h3>
            <Link
              href="/admin/colis"
              className="text-xs font-semibold text-sky-600 hover:underline"
            >
              Tous les colis →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b text-slate-400 text-left uppercase tracking-wider">
                  <th className="py-2.5 pr-3">Réf</th>
                  <th className="py-2.5 pr-3">Client</th>
                  <th className="py-2.5 pr-3">Désignation</th>
                  <th className="py-2.5 pr-3">Poids / Vol</th>
                  <th className="py-2.5 pr-3">Statut</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {parcels.slice(0, 6).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-mono font-bold text-[#0F2B5B]">
                      {p.reference}
                    </td>
                    <td className="py-3 pr-3 font-medium text-slate-800">
                      {p.clientProfile.user.firstName} {p.clientProfile.user.lastName}
                    </td>
                    <td className="py-3 pr-3 text-slate-600 truncate max-w-[140px]">
                      {p.name}
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      {formatWeight(toNumber(p.actualWeightKg ?? p.weightKg))} •{" "}
                      {formatVolume(toNumber(p.actualVolumeM3 ?? p.volumeM3))}
                    </td>
                    <td className="py-3 pr-3">
                      <ParcelStatusBadge status={p.status} />
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        href={`/admin/colis/${p.id}`}
                        className="font-semibold text-sky-600 hover:underline"
                      >
                        Gérer →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Activity logs */}
        <div className="lg:col-span-4 surface-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#0F2B5B] flex items-center gap-1.5">
              <Activity className="size-4 text-[#F97316]" /> Journal récent
            </h3>
            <Link
              href="/admin/journal"
              className="text-xs font-semibold text-sky-600 hover:underline"
            >
              Journal complet
            </Link>
          </div>

          <div className="divide-y space-y-1">
            {recentLogs.map((log) => (
              <div key={log.id} className="py-2.5 text-xs text-slate-600 space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0F2B5B]">{log.action}</span>
                  <span className="text-[10px] text-slate-400">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  {log.entity} • {log.user ? `${log.user.firstName} ${log.user.lastName}` : "Système"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
