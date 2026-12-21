import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Box,
  Calendar,
  CheckCircle2,
  FileDown,
  MapPin,
  Scale,
  Ship,
  Truck,
} from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatVolume,
  formatWeight,
  toNumber,
} from "@/lib/utils";
import {
  DemoBadge,
  ParcelStatusBadge,
  ShipmentStatusBadge,
} from "@/components/shared/status-badge";
import { ParcelTrackingTimeline } from "@/components/shared/parcel-timeline";
import { PARCEL_CATEGORY_META, RECEPTION_MODE_META } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function ClientColisDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !user.clientProfileId) {
    redirect("/connexion");
  }

  const { id } = await params;

  const parcel = await prisma.parcel.findUnique({
    where: { id },
    include: {
      photos: { orderBy: { createdAt: "desc" } },
      statusHistory: { orderBy: { createdAt: "desc" } },
      pickupRequest: {
        include: {
          assignments: {
            include: { agent: { select: { firstName: true, lastName: true, phone: true } } },
            orderBy: { createdAt: "desc" },
          },
        },
      },
      warehouseReception: {
        include: { warehouse: true, location: true, agent: true, photos: true },
      },
      containerParcel: {
        include: {
          container: {
            include: { shipment: { include: { timeline: { orderBy: { createdAt: "desc" } } } } },
          },
        },
      },
    },
  });

  if (!parcel || parcel.clientProfileId !== user.clientProfileId) {
    notFound();
  }

  const volumeM3 = toNumber(parcel.actualVolumeM3 ?? parcel.volumeM3);
  const weightKg = toNumber(parcel.actualWeightKg ?? parcel.weightKg);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/client/colis"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F2B5B] transition-colors"
        >
          <ArrowLeft className="size-4" /> Retour à mes colis
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/documents/declaration-receipt/${parcel.id}?download=1`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2B5B] hover:bg-slate-50 shadow-xs"
          >
            <FileDown className="size-3.5 text-sky-600" /> Reçu de déclaration PDF
          </a>
          {parcel.warehouseReception && (
            <a
              href={`/api/documents/reception-slip/${parcel.id}?download=1`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100/70"
            >
              <FileDown className="size-3.5" /> Bon de réception entrepôt PDF
            </a>
          )}
        </div>
      </div>

      {/* Main summary card */}
      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b pb-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200">
                {parcel.reference}
              </span>
              <DemoBadge isDemo={parcel.isDemo} />
            </div>
            <h1 className="text-2xl font-extrabold text-[#0F2B5B]">
              {parcel.name}
            </h1>
            <p className="text-xs text-slate-500">
              Catégorie : {PARCEL_CATEGORY_META[parcel.category]} • Déclaré le{" "}
              {formatDateTime(parcel.createdAt)}
            </p>
          </div>
          <ParcelStatusBadge status={parcel.status} />
        </div>

        {/* 4 Metrics boxes */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Box className="size-3.5 text-sky-600" /> Volume
            </span>
            <div className="text-xl font-bold text-[#0F2B5B]">
              {formatVolume(volumeM3)}
            </div>
            {parcel.actualVolumeM3 && (
              <span className="text-[10px] text-emerald-600 font-medium">
                Mesuré à l&apos;entrepôt
              </span>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Scale className="size-3.5 text-[#F97316]" /> Poids
            </span>
            <div className="text-xl font-bold text-[#0F2B5B]">
              {formatWeight(weightKg)}
            </div>
            {parcel.actualWeightKg && (
              <span className="text-[10px] text-emerald-600 font-medium">
                Pesée certifiée
              </span>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Truck className="size-3.5 text-indigo-600" /> Réception
            </span>
            <div className="text-sm font-bold text-slate-800">
              {RECEPTION_MODE_META[parcel.receptionMode].shortLabel}
            </div>
            <span className="text-[10px] text-slate-500">
              {parcel.receptionMode === "HOME_PICKUP" ? "Collecte France" : "Dépôt quai"}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1">
              <Calendar className="size-3.5 text-teal-600" /> Valeur déclarée
            </span>
            <div className="text-xl font-bold text-slate-800">
              {parcel.declaredValue
                ? formatCurrency(parcel.declaredValue, parcel.declaredCurrency)
                : "Non déclarée"}
            </div>
            <span className="text-[10px] text-slate-500">
              Quantité : {parcel.quantity} colis
            </span>
          </div>
        </div>

        {/* Content description */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-1 text-sm">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Description du contenu
          </div>
          <p className="text-slate-700 leading-relaxed">{parcel.description}</p>
          {parcel.comment && (
            <p className="text-xs text-slate-500 italic pt-1">
              Note : {parcel.comment}
            </p>
          )}
        </div>

        {/* Associated Pickup info */}
        {parcel.pickupRequest && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-4.5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-indigo-950">
                <MapPin className="size-4 text-indigo-600" /> Enlèvement à domicile
              </div>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-indigo-700 border border-indigo-200">
                {parcel.pickupRequest.status}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-indigo-950">
              <div>
                <span className="text-indigo-600/80 block">Adresse de collecte</span>
                <span className="font-semibold">
                  {parcel.pickupRequest.address}, {parcel.pickupRequest.postalCode}{" "}
                  {parcel.pickupRequest.city}
                </span>
              </div>
              <div>
                <span className="text-indigo-600/80 block">Contact</span>
                <span className="font-semibold">
                  {parcel.pickupRequest.contactName} ({parcel.pickupRequest.contactPhone})
                </span>
              </div>
              <div>
                <span className="text-indigo-600/80 block">Créneau souhaité</span>
                <span className="font-semibold">
                  {formatDate(parcel.pickupRequest.preferredDate)} •{" "}
                  {parcel.pickupRequest.preferredSlot || "Non précisé"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Container & Shipment assignment */}
        {parcel.containerParcel && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-[#0F2B5B]">
                <Ship className="size-4 text-sky-600" /> Conteneur maritime &amp; Expédition
              </div>
              {parcel.containerParcel.container.shipment && (
                <ShipmentStatusBadge
                  status={parcel.containerParcel.container.shipment.status}
                />
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700">
              <div>
                <span className="text-slate-400 block">Numéro de conteneur</span>
                <span className="font-mono font-bold text-[#0F2B5B] text-sm">
                  {parcel.containerParcel.container.containerNumber}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Liaison maritime</span>
                <span className="font-semibold text-slate-900">
                  {parcel.containerParcel.container.departurePort || "France"} →{" "}
                  {parcel.containerParcel.container.arrivalPort || "Madagascar"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Départ prévu</span>
                <span className="font-semibold text-slate-900">
                  {formatDate(
                    parcel.containerParcel.container.plannedDepartureDate
                  )}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Photos if any */}
        {parcel.photos.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Photos du colis
            </div>
            <div className="flex flex-wrap gap-3">
              {parcel.photos.map((p) => (
                <a
                  key={p.id}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative size-24 rounded-xl border border-slate-200 overflow-hidden bg-slate-100"
                >
                  <img
                    src={p.url}
                    alt={p.caption || "Photo colis"}
                    className="size-full object-cover group-hover:scale-105 transition-transform"
                  />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Chronological Tracking Timeline */}
      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-bold text-[#0F2B5B]">
          Suivi logistique et historique des étapes
        </h2>
        <ParcelTrackingTimeline
          currentStatus={parcel.status}
          history={parcel.statusHistory.map((h) => ({
            id: h.id,
            status: h.status,
            comment: h.comment,
            agentName: h.agentName,
            createdAt: h.createdAt,
          }))}
        />
      </div>
    </div>
  );
}
