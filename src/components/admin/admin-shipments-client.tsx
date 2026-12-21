"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Ship,
  Plus,
  Search,
  Calendar,
  Anchor,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  Clock,
  FileText,
  Boxes,
  ArrowRight,
  ShieldCheck,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SHIPMENT_STATUS_META } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

interface ShipmentsClientProps {
  initialShipments: any[];
  availableContainers: any[];
}

export function AdminShipmentsClient({
  initialShipments,
  availableContainers,
}: ShipmentsClientProps) {
  const [shipments, setShipments] = useState(initialShipments);
  const [search, setSearch] = useState("");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<any | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Create form state
  const [containerId, setContainerId] = useState(availableContainers[0]?.id || "");
  const [shippingCompany, setShippingCompany] = useState("CMA CGM");
  const [vesselName, setVesselName] = useState("");
  const [voyageNumber, setVoyageNumber] = useState("");
  const [billOfLading, setBillOfLading] = useState("");
  const [plannedDepartureDate, setPlannedDepartureDate] = useState("");
  const [plannedArrivalDate, setPlannedArrivalDate] = useState("");

  // Status update form state
  const [nextStatus, setNextStatus] = useState("IN_TRANSIT");
  const [timelineTitle, setTimelineTitle] = useState("");
  const [timelineDescription, setTimelineDescription] = useState("");
  const [timelineLocation, setTimelineLocation] = useState("");
  const [actualDepartureDate, setActualDepartureDate] = useState("");
  const [actualArrivalDate, setActualArrivalDate] = useState("");

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!containerId) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          containerId,
          shippingCompany,
          vesselName,
          voyageNumber,
          billOfLading,
          plannedDepartureDate: plannedDepartureDate ? new Date(plannedDepartureDate).toISOString() : null,
          plannedArrivalDate: plannedArrivalDate ? new Date(plannedArrivalDate).toISOString() : null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la création de l'expédition");
      }

      setShipments((prev) => [data, ...prev]);
      setCreateModalOpen(false);
      setSuccessMsg("Expédition maritime créée avec succès !");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur");
    } finally {
      setSubmitting(false);
    }
  };

  const openStatusModal = (shipment: any) => {
    setSelectedShipment(shipment);
    setNextStatus(shipment.status);
    setTimelineTitle("");
    setTimelineDescription("");
    setTimelineLocation(shipment.departurePort || "");
    setActualDepartureDate("");
    setActualArrivalDate("");
    setErrorMsg("");
    setStatusModalOpen(true);
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedShipment) return;
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await fetch(`/api/shipments/${selectedShipment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          timelineTitle: timelineTitle || undefined,
          timelineDescription: timelineDescription || undefined,
          timelineLocation: timelineLocation || undefined,
          actualDepartureDate: actualDepartureDate ? new Date(actualDepartureDate).toISOString() : undefined,
          actualArrivalDate: actualArrivalDate ? new Date(actualArrivalDate).toISOString() : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la mise à jour");
      }

      setShipments((prev) =>
        prev.map((s) => (s.id === selectedShipment.id ? data : s))
      );
      setStatusModalOpen(false);
      setSuccessMsg("Statut d'expédition et journal mis à jour !");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = shipments.filter((s) => {
    const term = search.toLowerCase();
    return (
      s.reference.toLowerCase().includes(term) ||
      s.container?.containerNumber?.toLowerCase().includes(term) ||
      s.shippingCompany?.toLowerCase().includes(term) ||
      s.billOfLading?.toLowerCase().includes(term) ||
      s.vesselName?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gestion des Expéditions Maritimes
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Liaison maritime France ➔ Madagascar : armateurs, connaissements (B/L), navires et journal d'étapes.
          </p>
        </div>

        <Button
          onClick={() => setCreateModalOpen(true)}
          disabled={availableContainers.length === 0}
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2 text-sm shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Nouvelle Expédition
        </Button>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Search */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Rechercher par réf, conteneur, navire, B/L..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 text-sm"
          />
        </div>
      </div>

      {/* Shipments List */}
      <div className="space-y-4">
        {filtered.map((shipment) => {
          const statusInfo = (SHIPMENT_STATUS_META as Record<string, any>)[shipment.status] || {
            label: shipment.status,
            variant: "secondary",
          };

          return (
            <div
              key={shipment.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center font-bold">
                    <Ship className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 text-base">
                        {shipment.reference}
                      </span>
                      <Badge variant={statusInfo.variant as any} className="text-xs">
                        {statusInfo.label}
                      </Badge>
                    </div>
                    <span className="text-xs text-slate-500 block mt-0.5">
                      Armateur : <strong className="text-slate-700">{shipment.shippingCompany || "Non défini"}</strong>
                      {shipment.vesselName && ` • Navire : ${shipment.vesselName}`}
                      {shipment.billOfLading && (
                        <span className="font-mono text-blue-600 ml-1">
                          (B/L : {shipment.billOfLading})
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    render={<Link href={`/admin/conteneurs/${shipment.containerId}`} />}
                    className="text-xs gap-1.5 h-8 font-mono"
                  >
                    <Boxes className="w-3.5 h-3.5 text-blue-600" />
                    {shipment.container?.containerNumber}
                  </Button>

                  <Button
                    size="sm"
                    onClick={() => openStatusModal(shipment)}
                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs gap-1.5 h-8"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Actualiser le statut
                  </Button>
                </div>
              </div>

              {/* Ports & Dates Route Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase tracking-wider font-semibold">
                    Port de chargement
                  </span>
                  <div className="font-semibold text-slate-900 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    {shipment.departurePort || "Le Havre (France)"}
                  </div>
                  <span className="text-slate-500 text-[11px] block mt-0.5">
                    Départ : {formatDate(shipment.actualDepartureDate || shipment.plannedDepartureDate)}
                  </span>
                </div>

                <div className="flex items-center justify-center text-slate-400">
                  <div className="flex items-center gap-2 w-full px-4">
                    <div className="h-0.5 bg-slate-200 flex-1" />
                    <Ship className="w-4 h-4 text-sky-600" />
                    <div className="h-0.5 bg-slate-200 flex-1" />
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-slate-400 block text-[10px] uppercase tracking-wider font-semibold">
                    Port de destination
                  </span>
                  <div className="font-semibold text-slate-900 flex items-center justify-end gap-1 mt-0.5">
                    <Anchor className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    {shipment.arrivalPort || "Toamasina (Madagascar)"}
                  </div>
                  <span className="text-slate-500 text-[11px] block mt-0.5">
                    Arrivée : {formatDate(shipment.actualArrivalDate || shipment.plannedArrivalDate)}
                  </span>
                </div>
              </div>

              {/* Latest timeline logs */}
              {shipment.timeline && shipment.timeline.length > 0 && (
                <div className="pt-2">
                  <p className="text-[11px] uppercase font-bold text-slate-400 tracking-wider mb-2">
                    Dernières étapes enregistrées
                  </p>
                  <div className="space-y-1.5 border-l-2 border-slate-200 pl-3">
                    {shipment.timeline.slice(0, 3).map((tl: any) => (
                      <div key={tl.id} className="text-xs">
                        <span className="font-semibold text-slate-800">{tl.title}</span>
                        <span className="text-slate-400 text-[11px] ml-2">
                          {formatDate(tl.createdAt)}
                        </span>
                        {tl.description && (
                          <p className="text-slate-500 text-[11px] mt-0.5">{tl.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
            <Ship className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-700">Aucune expédition en cours</p>
            <p className="text-xs text-slate-400 mt-1">
              Associez un conteneur verrouillé à un armateur pour créer un dossier d'expédition.
            </p>
          </div>
        )}
      </div>

      {/* CREATE SHIPMENT MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Ship className="w-5 h-5 text-blue-600" />
                Créer une Expédition Maritime
              </h3>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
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

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Sélectionner le conteneur maritime *
                </label>
                <select
                  value={containerId}
                  onChange={(e) => setContainerId(e.target.value)}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  required
                >
                  {availableContainers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.containerNumber} ({c.type} — {c._count?.parcels || 0} colis)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Compagnie maritime (Armateur)
                  </label>
                  <select
                    value={shippingCompany}
                    onChange={(e) => setShippingCompany(e.target.value)}
                    className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  >
                    <option value="CMA CGM">CMA CGM</option>
                    <option value="MSC">MSC (Mediterranean Shipping Co)</option>
                    <option value="Maersk">Maersk Line</option>
                    <option value="Hapag-Lloyd">Hapag-Lloyd</option>
                    <option value="Autre">Autre transporteur</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    N° Connaissement (B/L)
                  </label>
                  <Input
                    value={billOfLading}
                    onChange={(e) => setBillOfLading(e.target.value)}
                    placeholder="Ex: MEDU12345678"
                    className="text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Nom du navire
                  </label>
                  <Input
                    value={vesselName}
                    onChange={(e) => setVesselName(e.target.value)}
                    placeholder="Ex: CMA CGM MARCO POLO"
                    className="text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    N° de voyage
                  </label>
                  <Input
                    value={voyageNumber}
                    onChange={(e) => setVoyageNumber(e.target.value)}
                    placeholder="Ex: 0MG21E"
                    className="text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Départ estimé (ETD)
                  </label>
                  <Input
                    type="date"
                    value={plannedDepartureDate}
                    onChange={(e) => setPlannedDepartureDate(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Arrivée estimée (ETA)
                  </label>
                  <Input
                    type="date"
                    value={plannedArrivalDate}
                    onChange={(e) => setPlannedArrivalDate(e.target.value)}
                    className="text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCreateModalOpen(false)}
                  className="text-xs"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  {submitting ? "Création..." : "Enregistrer l'expédition"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPDATE STATUS MODAL */}
      {statusModalOpen && selectedShipment && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Navigation className="w-5 h-5 text-blue-600" />
                Actualiser le statut d'expédition
              </h3>
              <button
                onClick={() => setStatusModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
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

            <form onSubmit={handleStatusSubmit} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Nouveau statut officiel *
                </label>
                <select
                  value={nextStatus}
                  onChange={(e) => {
                    setNextStatus(e.target.value);
                    const label = (SHIPMENT_STATUS_META as Record<string, any>)[e.target.value]?.label || "";
                    setTimelineTitle(label);
                  }}
                  className="w-full text-xs font-medium border border-slate-200 rounded-lg p-2.5 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                >
                  <option value="PREPARATION">En préparation au port de départ</option>
                  <option value="AWAITING_LOADING">En attente de chargement navire</option>
                  <option value="LOADING">Chargement à bord du navire</option>
                  <option value="READY_TO_SHIP">Prêt à appareiller</option>
                  <option value="SHIPPED">Navire parti (Appareillé)</option>
                  <option value="IN_TRANSIT">En transit maritime</option>
                  <option value="ARRIVED_PORT">Arrivé au Port de Toamasina</option>
                  <option value="CUSTOMS">Contrôle & Dédouanement à quai</option>
                  <option value="AVAILABLE_MADAGASCAR">Disponible à notre entrepôt Tamatave/Tana</option>
                  <option value="DELIVERING">En cours de livraison finale</option>
                  <option value="COMPLETED">Expédition clôturée</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Titre de l'étape journal *
                </label>
                <Input
                  value={timelineTitle}
                  onChange={(e) => setTimelineTitle(e.target.value)}
                  placeholder="Ex : Appareillage du Havre / Arrivée en rade de Toamasina"
                  required
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Localisation actuelle constatée (Réelle)
                </label>
                <Input
                  value={timelineLocation}
                  onChange={(e) => setTimelineLocation(e.target.value)}
                  placeholder="Ex: Le Havre / Golfe de Gascogne / Océan Indien / Port de Toamasina"
                  className="text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Description / Détails de l'étape
                </label>
                <textarea
                  value={timelineDescription}
                  onChange={(e) => setTimelineDescription(e.target.value)}
                  placeholder="Ex: Le navire a accosté au quai C du port de Toamasina. Début du déchargement prévu demain..."
                  rows={2}
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setStatusModalOpen(false)}
                  className="text-xs"
                >
                  Annuler
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  {submitting ? "Mise à jour..." : "Enregistrer l'étape"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
