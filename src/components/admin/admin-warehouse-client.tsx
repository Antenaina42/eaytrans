"use client";

import { useState } from "react";
import Link from "next/link";
import {
  PackageCheck,
  Warehouse,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Scale,
  MapPin,
  Calendar,
  Eye,
  FileText,
  FileDown,
  Boxes,
  Plus,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatVolume, formatWeight, formatDate } from "@/lib/utils";

interface WarehouseClientProps {
  initialReceptions: any[];
  warehouses: any[];
  awaitingParcels: any[];
}

export function AdminWarehouseClient({
  initialReceptions,
  warehouses,
  awaitingParcels: initialAwaiting,
}: WarehouseClientProps) {
  const [receptions, setReceptions] = useState(initialReceptions);
  const [awaitingParcels, setAwaitingParcels] = useState(initialAwaiting);
  const [activeTab, setActiveTab] = useState<"awaiting" | "receptions" | "locations">("awaiting");
  const [search, setSearch] = useState("");
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<string>("ALL");

  // Reception dialog state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState<any | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [receivedParcelId, setReceivedParcelId] = useState<string | null>(null);

  // Form fields
  const [warehouseId, setWarehouseId] = useState(warehouses[0]?.id || "");
  const [locationId, setLocationId] = useState("");
  const [lengthCm, setLengthCm] = useState("");
  const [widthCm, setWidthCm] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [condition, setCondition] = useState("BON_ETAT");
  const [observations, setObservations] = useState("");
  const [targetStatus, setTargetStatus] = useState("STORED");

  const openReceptionModal = (parcel: any) => {
    setSelectedParcel(parcel);
    setLengthCm((parcel.lengthCm ?? parcel.declaredLengthCm)?.toString() || "");
    setWidthCm((parcel.widthCm ?? parcel.declaredWidthCm)?.toString() || "");
    setHeightCm((parcel.heightCm ?? parcel.declaredHeightCm)?.toString() || "");
    setWeightKg((parcel.weightKg ?? parcel.declaredWeightKg)?.toString() || "");
    setCondition("BON_ETAT");
    setObservations("");
    setErrorMsg("");
    setSuccessMsg("");
    setReceivedParcelId(null);
    setModalOpen(true);
  };

  const calculatedVolumeM3 =
    parseFloat(lengthCm) && parseFloat(widthCm) && parseFloat(heightCm)
      ? (parseFloat(lengthCm) * parseFloat(widthCm) * parseFloat(heightCm)) / 1000000
      : 0;

  const handleReceptionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParcel) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/warehouse/receptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parcelId: selectedParcel.id,
          warehouseId,
          locationId: locationId || null,
          measuredLengthCm: parseFloat(lengthCm),
          measuredWidthCm: parseFloat(widthCm),
          measuredHeightCm: parseFloat(heightCm),
          measuredWeightKg: parseFloat(weightKg),
          condition,
          observations: observations || null,
          targetStatus,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de l'enregistrement");
      }

      setSuccessMsg("Colis réceptionné et enregistré avec succès ! L'attestation PDF signée est prête.");
      setReceivedParcelId(selectedParcel.id);
      setAwaitingParcels((prev) => prev.filter((p) => p.id !== selectedParcel.id));
      setReceptions((prev) => [data, ...prev]);
    } catch (err: any) {
      setErrorMsg(err.message || "Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  };

  // Filtered lists
  const filteredAwaiting = awaitingParcels.filter((p) => {
    const term = search.toLowerCase();
    const label = (p.name || p.title || "").toLowerCase();
    return (
      p.reference.toLowerCase().includes(term) ||
      label.includes(term) ||
      p.clientProfile?.user?.lastName?.toLowerCase().includes(term) ||
      p.clientProfile?.user?.firstName?.toLowerCase().includes(term)
    );
  });

  const filteredReceptions = receptions.filter((r) => {
    const term = search.toLowerCase();
    const parcelLabel = (r.parcel?.name || r.parcel?.title || "").toLowerCase();
    const matchesSearch =
      r.parcel?.reference.toLowerCase().includes(term) ||
      parcelLabel.includes(term) ||
      r.parcel?.clientProfile?.user?.lastName?.toLowerCase().includes(term);

    const matchesWarehouse =
      selectedWarehouseId === "ALL" || r.warehouseId === selectedWarehouseId;

    return matchesSearch && matchesWarehouse;
  });

  const currentWarehouseLocations =
    warehouses.find((w) => w.id === warehouseId)?.locations || [];

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gestion Entrepôt & Réceptions
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Contrôle physique, pesée certifiée, étiquetage et assignation aux emplacements de stockage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            render={<Link href="/admin/colis" />}
            className="text-xs"
          >
            Tous les colis
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              En attente de réception
            </p>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {awaitingParcels.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <PackageCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Total réceptionnés
            </p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              {receptions.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
              Entrepôts actifs
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-1">
              {warehouses.length}
            </p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Warehouse className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 gap-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab("awaiting")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 touch-manipulation ${
            activeTab === "awaiting"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <PackageCheck className="w-4 h-4" />
          Colis à réceptionner
          <span className="ml-1 px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-800">
            {awaitingParcels.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("receptions")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 touch-manipulation ${
            activeTab === "receptions"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          Historique des réceptions ({receptions.length})
        </button>

        <button
          onClick={() => setActiveTab("locations")}
          className={`pb-3 text-sm font-semibold transition-colors flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 touch-manipulation ${
            activeTab === "locations"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Boxes className="w-4 h-4" />
          Plan des rayonnages
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Rechercher par réf, titre, client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 text-sm"
          />
        </div>

        {activeTab === "receptions" && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-slate-500 font-medium">Entrepôt :</span>
            <select
              value={selectedWarehouseId}
              onChange={(e) => setSelectedWarehouseId(e.target.value)}
              className="text-xs font-medium border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">Tous les entrepôts</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.city})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* TAB 1: Awaiting Parcels */}
      {activeTab === "awaiting" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {filteredAwaiting.length === 0 ? (
            <div className="p-12 text-center">
              <PackageCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-700">
                Aucun colis en attente de réception
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Tous les colis déclarés ou collectés sont actuellement enregistrés en entrepôt.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Card View (Awaiting) */}
              <div className="md:hidden divide-y divide-slate-100">
                {filteredAwaiting.map((parcel) => (
                  <div key={parcel.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-xs font-bold text-blue-600">
                          {parcel.reference}
                        </div>
                        <div className="font-semibold text-slate-900 text-sm mt-0.5">
                          {parcel.name || parcel.title}
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {parcel.clientProfile?.user?.firstName} {parcel.clientProfile?.user?.lastName}
                        </div>
                      </div>
                      <StatusBadge status={parcel.status} />
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      <span>
                        {parcel.lengthCm ?? parcel.declaredLengthCm}×{parcel.widthCm ?? parcel.declaredWidthCm}×
                        {parcel.heightCm ?? parcel.declaredHeightCm} cm
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatWeight(parcel.weightKg ?? parcel.declaredWeightKg)} •{" "}
                        {formatVolume(parcel.volumeM3 ?? parcel.declaredVolumeM3)}
                      </span>
                    </div>
                    <Button
                      onClick={() => openReceptionModal(parcel)}
                      className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold gap-2 touch-manipulation"
                    >
                      <Scale className="w-4 h-4" />
                      Contrôler &amp; Réceptionner
                    </Button>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4">Réf. Colis</th>
                    <th className="py-3.5 px-4">Désignation</th>
                    <th className="py-3.5 px-4">Expéditeur</th>
                    <th className="py-3.5 px-4">Déclaré (L×l×h / Poids)</th>
                    <th className="py-3.5 px-4">Volume déclaré</th>
                    <th className="py-3.5 px-4">Statut</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAwaiting.map((parcel) => (
                    <tr key={parcel.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-semibold text-blue-600">
                        {parcel.reference}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-900">
                        {parcel.name || parcel.title}
                        <div className="text-xs text-slate-400 capitalize">
                          {parcel.category?.toLowerCase()}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {parcel.clientProfile?.user?.firstName}{" "}
                        {parcel.clientProfile?.user?.lastName}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {parcel.lengthCm ?? parcel.declaredLengthCm}×{parcel.widthCm ?? parcel.declaredWidthCm}×
                        {parcel.heightCm ?? parcel.declaredHeightCm} cm
                        <div className="text-xs font-semibold text-slate-900">
                          {formatWeight(parcel.weightKg ?? parcel.declaredWeightKg)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-mono text-xs">
                        {formatVolume(parcel.volumeM3 ?? parcel.declaredVolumeM3)}
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={parcel.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          size="sm"
                          onClick={() => openReceptionModal(parcel)}
                          className="bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1.5"
                        >
                          <Scale className="w-3.5 h-3.5" />
                          Réceptionner
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: Receptions History */}
      {activeTab === "receptions" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {filteredReceptions.length === 0 ? (
            <div className="p-12 text-center">
              <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm font-medium text-slate-700">
                Aucune réception trouvée
              </p>
            </div>
          ) : (
            <>
              {/* Mobile Card View (Receptions) */}
              <div className="md:hidden divide-y divide-slate-100">
                {filteredReceptions.map((rec) => (
                  <div key={rec.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/admin/colis/${rec.parcelId}`}
                          className="font-mono text-xs font-bold text-blue-600"
                        >
                          {rec.parcel?.reference}
                        </Link>
                        <div className="font-semibold text-slate-900 text-sm mt-0.5">
                          {rec.parcel?.name || rec.parcel?.title}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {formatDate(rec.receivedAt)} • {rec.warehouse?.name}
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[10px] shrink-0">
                        {rec.location?.code || "Zone libre"}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs">
                      <span className="text-slate-600">{rec.condition || "Conforme"}</span>
                      <span className="font-semibold text-slate-900">
                        {formatWeight(rec.measuredWeightKg)} • {formatVolume(rec.measuredVolumeM3)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <a
                        href={`/api/documents/reception-slip/${rec.parcelId}?download=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F2B5B] px-3 h-10 text-xs font-semibold text-white touch-manipulation"
                      >
                        <FileText className="w-4 h-4" />
                        Attestation Signée PDF
                      </a>
                      <a
                        href={`/api/documents/parcel-sheet/${rec.parcelId}?download=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 h-10 text-xs font-semibold text-slate-700 touch-manipulation"
                      >
                        <Eye className="w-4 h-4" />
                        Fiche
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50/80 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4">Date réception</th>
                    <th className="py-3.5 px-4">Colis</th>
                    <th className="py-3.5 px-4">Entrepôt / Emplacement</th>
                    <th className="py-3.5 px-4">Mesures réelles</th>
                    <th className="py-3.5 px-4">État & Observations</th>
                    <th className="py-3.5 px-4">Agent</th>
                    <th className="py-3.5 px-4 text-right">Documents</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredReceptions.map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {formatDate(rec.receivedAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <Link
                          href={`/admin/colis/${rec.parcelId}`}
                          className="font-mono font-semibold text-blue-600 hover:underline"
                        >
                          {rec.parcel?.reference}
                        </Link>
                        <div className="text-xs text-slate-700 font-medium">
                          {rec.parcel?.name || rec.parcel?.title}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900 text-xs">
                          {rec.warehouse?.name}
                        </div>
                        {rec.location ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded-md mt-0.5">
                            <MapPin className="w-3 h-3" /> {rec.location.code}
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            Non affecté à une travée
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 text-xs">
                          {formatWeight(rec.measuredWeightKg)}
                        </div>
                        <div className="font-mono text-xs text-slate-500">
                          {formatVolume(rec.measuredVolumeM3)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {rec.measuredLengthCm}×{rec.measuredWidthCm}×{rec.measuredHeightCm} cm
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={rec.condition === "BON_ETAT" ? "secondary" : "destructive"}
                          className="text-[10px]"
                        >
                          {rec.condition === "BON_ETAT" ? "Bon état" : rec.condition}
                        </Badge>
                        {rec.observations && (
                          <p className="text-xs text-slate-500 mt-1 italic line-clamp-1">
                            {rec.observations}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {rec.agent ? `${rec.agent.firstName} ${rec.agent.lastName}` : "—"}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            render={<a href={`/api/documents/reception-slip/${rec.parcelId}?download=1`} target="_blank" rel="noreferrer" />}
                            title="Attestation de prise en charge PDF (Signée)"
                            className="h-8 w-8 p-0"
                          >
                            <FileText className="w-4 h-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            render={<a href={`/api/documents/parcel-sheet/${rec.parcelId}?download=1`} target="_blank" rel="noreferrer" />}
                            title="Fiche signalétique PDF"
                            className="h-8 w-8 p-0"
                          >
                            <Eye className="w-4 h-4 text-blue-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: Warehouse Layout */}
      {activeTab === "locations" && (
        <div className="space-y-6">
          {warehouses.map((wh) => (
            <div key={wh.id} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Warehouse className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{wh.name}</h3>
                    <p className="text-xs text-slate-500">
                      {wh.address}, {wh.postalCode} {wh.city} • Capacité max : {wh.capacityM3} m³
                    </p>
                  </div>
                </div>

                <Badge variant="outline" className="text-xs">
                  {wh.locations?.length || 0} emplacements configurés
                </Badge>
              </div>

              {wh.locations && wh.locations.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {wh.locations.map((loc: any) => (
                    <div
                      key={loc.id}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        loc.isOccupied
                          ? "bg-amber-50/70 border-amber-200 text-amber-900"
                          : "bg-emerald-50/60 border-emerald-200 text-emerald-900"
                      }`}
                    >
                      <div className="font-mono font-bold text-sm">{loc.code}</div>
                      <div className="text-[10px] uppercase tracking-wider font-semibold mt-1">
                        {loc.isOccupied ? "Occupé" : "Disponible"}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Zone {loc.zone} • {loc.maxWeightKg} kg max
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">
                  Aucun emplacement de rayonnage configuré pour cet entrepôt.
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* RECEPTION MODAL */}
      {modalOpen && selectedParcel && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Scale className="w-5 h-5 text-blue-600" />
                  Contrôle & Réception Entrepôt
                </h3>
                <p className="text-xs text-slate-500">
                  Colis <span className="font-mono font-semibold text-blue-600">{selectedParcel.reference}</span> — {selectedParcel.name || selectedParcel.title}
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="mt-4 p-3 rounded-xl bg-rose-50 text-rose-700 text-xs border border-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="mt-4 p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs border border-emerald-200 space-y-2.5">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
                {receivedParcelId && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={`/api/documents/reception-slip/${receivedParcelId}?download=1`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2B5B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#173d7e] shadow-xs"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                      Télécharger l&apos;attestation PDF (Signée)
                    </a>
                    <a
                      href={`/api/documents/parcel-sheet/${receivedParcelId}?download=1`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Fiche colis PDF
                    </a>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleReceptionSubmit} className="mt-4 space-y-4">
              {/* Warehouse & Location */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Entrepôt d'accueil *
                  </label>
                  <select
                    value={warehouseId}
                    onChange={(e) => {
                      setWarehouseId(e.target.value);
                      setLocationId("");
                    }}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                    required
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Emplacement / Rayonnage
                  </label>
                  <select
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  >
                    <option value="">Sélectionner (optionnel)</option>
                    {currentWarehouseLocations.map((loc: any) => (
                      <option
                        key={loc.id}
                        value={loc.id}
                        disabled={loc.isOccupied}
                      >
                        {loc.code} ({loc.isOccupied ? "Occupé" : "Libre"})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Physical measurements */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Mesures physiques certifiées (Longueur × Largeur × Hauteur en cm, Poids en kg) *
                </label>
                <div className="grid grid-cols-4 gap-2">
                  <div>
                    <span className="text-[10px] text-slate-400 block mb-0.5">Longueur (cm)</span>
                    <Input
                      type="number"
                      step="0.1"
                      min="1"
                      value={lengthCm}
                      onChange={(e) => setLengthCm(e.target.value)}
                      required
                      className="text-xs font-mono"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block mb-0.5">Largeur (cm)</span>
                    <Input
                      type="number"
                      step="0.1"
                      min="1"
                      value={widthCm}
                      onChange={(e) => setWidthCm(e.target.value)}
                      required
                      className="text-xs font-mono"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block mb-0.5">Hauteur (cm)</span>
                    <Input
                      type="number"
                      step="0.1"
                      min="1"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      required
                      className="text-xs font-mono"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block mb-0.5">Poids (kg)</span>
                    <Input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      required
                      className="text-xs font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="mt-2 p-2.5 rounded-lg bg-blue-50/70 border border-blue-100 flex items-center justify-between text-xs">
                  <span className="text-blue-800 font-medium">Volume cubique calculé :</span>
                  <span className="font-mono font-bold text-blue-900 text-sm">
                    {calculatedVolumeM3.toFixed(4)} m³
                  </span>
                </div>
              </div>

              {/* Condition & Status */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    État du colis / Emballage
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  >
                    <option value="BON_ETAT">Bon état conforme</option>
                    <option value="EMBALLAGE_ENDOMMAGE">Emballage endommagé</option>
                    <option value="REEMBALLE">Réemballé / Renforcé</option>
                    <option value="RESERVES">Réserves formulées</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Statut cible du colis
                  </label>
                  <select
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  >
                    <option value="STORED">Stocké en entrepôt (Prêt conteneur)</option>
                    <option value="IN_CONTROL">En cours de contrôle qualité</option>
                    <option value="RECEIVED_AT_WAREHOUSE">Réceptionné (En attente contrôle)</option>
                  </select>
                </div>
              </div>

              {/* Observations */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Observations / Réserves / Remarques
                </label>
                <textarea
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  placeholder="Ex : Colis légèrement cabossé sur le coin supérieur droit mais contenu intact..."
                  rows={2}
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setModalOpen(false);
                    setReceivedParcelId(null);
                  }}
                  disabled={submitting}
                  className="text-xs"
                >
                  {receivedParcelId ? "Fermer" : "Annuler"}
                </Button>
                {!receivedParcelId && (
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                  >
                    {submitting ? "Enregistrement..." : "Valider la réception certifiée"}
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
