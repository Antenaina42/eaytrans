import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileDown } from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission, isStaffRole } from "@/lib/permissions";
import { toNumber } from "@/lib/utils";
import { AdminParcelEditor } from "@/components/admin/admin-parcel-editor";
import { ParcelTrackingTimeline } from "@/components/shared/parcel-timeline";

export const dynamic = "force-dynamic";

export default async function AdminColisDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) {
    redirect("/connexion");
  }
  if (!hasPermission(user.role, "parcels:read", user.permissions)) {
    redirect("/admin/dashboard");
  }

  const { id } = await params;

  const parcel = await prisma.parcel.findUnique({
    where: { id },
    include: {
      clientProfile: {
        include: { user: { select: { firstName: true, lastName: true, email: true, phone: true } } },
      },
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
        include: { container: { select: { id: true, containerNumber: true, isLocked: true } } },
      },
    },
  });

  if (!parcel) {
    notFound();
  }

  const serialized = {
    id: parcel.id,
    reference: parcel.reference,
    name: parcel.name,
    description: parcel.description || "",
    category: parcel.category,
    quantity: parcel.quantity,
    declaredValue: parcel.declaredValue !== null ? toNumber(parcel.declaredValue) : null,
    declaredCurrency: parcel.declaredCurrency,
    comment: parcel.comment || "",
    lengthCm: toNumber(parcel.lengthCm),
    widthCm: toNumber(parcel.widthCm),
    heightCm: toNumber(parcel.heightCm),
    weightKg: toNumber(parcel.weightKg),
    volumeM3: toNumber(parcel.volumeM3),
    actualLengthCm: parcel.actualLengthCm !== null ? toNumber(parcel.actualLengthCm) : null,
    actualWidthCm: parcel.actualWidthCm !== null ? toNumber(parcel.actualWidthCm) : null,
    actualHeightCm: parcel.actualHeightCm !== null ? toNumber(parcel.actualHeightCm) : null,
    actualWeightKg: parcel.actualWeightKg !== null ? toNumber(parcel.actualWeightKg) : null,
    actualVolumeM3: parcel.actualVolumeM3 !== null ? toNumber(parcel.actualVolumeM3) : null,
    receptionMode: parcel.receptionMode,
    status: parcel.status,
    isDemo: parcel.isDemo,
    client: {
      clientRef: parcel.clientProfile.clientRef,
      name: `${parcel.clientProfile.user.firstName} ${parcel.clientProfile.user.lastName}`,
      email: parcel.clientProfile.user.email,
      phone: parcel.clientProfile.user.phone,
    },
    container: parcel.containerParcel?.container ?? null,
    warehouseReception: parcel.warehouseReception
      ? {
          warehouseName: parcel.warehouseReception.warehouse.name,
          locationCode: parcel.warehouseReception.location?.code ?? "Zone réception",
          condition: parcel.warehouseReception.condition,
          observations: parcel.warehouseReception.observations,
        }
      : null,
    photos: parcel.photos.map((p) => ({ id: p.id, url: p.url, caption: p.caption })),
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin/colis"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F2B5B]"
        >
          <ArrowLeft className="size-4" /> Retour aux colis
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/api/documents/declaration-receipt/${parcel.id}?download=1`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2B5B] hover:bg-slate-50"
          >
            <FileDown className="size-3.5 text-sky-600" /> Reçu déclaration PDF
          </a>
          {parcel.warehouseReception && (
            <a
              href={`/api/documents/reception-slip/${parcel.id}?download=1`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
            >
              <FileDown className="size-3.5" /> Bon réception entrepôt PDF
            </a>
          )}
          <a
            href={`/api/documents/parcel-sheet/${parcel.id}?download=1`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <FileDown className="size-3.5" /> Fiche signalétique PDF
          </a>
        </div>
      </div>

      <AdminParcelEditor parcel={serialized} />

      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-4">
        <h2 className="text-lg font-bold text-[#0F2B5B]">
          Historique chronologique des changements de statut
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
