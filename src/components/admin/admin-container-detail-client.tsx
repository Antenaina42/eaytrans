"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Boxes,
  Lock,
  Unlock,
  Plus,
  Trash2,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Ship,
  ArrowLeft,
  Search,
  Box,
  Layers,
  ShieldCheck,
  Calendar,
  Anchor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CONTAINER_TYPE_META } from "@/lib/constants";
import { formatVolume, formatWeight, formatDate } from "@/lib/utils";

// Dynamic import with ssr: false for Three.js Canvas
const ContainerViewer3D = dynamic(
  () => import("@/components/container/container-3d"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[480px] w-full rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 text-sm">
        <div className="flex flex-col items-center gap-2">
          <div className="size-8 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
          <span>Initialisation du modèle 3D du conteneur...</span>
        </div>
      </div>
    ),
  }
);

interface ContainerDetailProps {
  initialContainer: any;
  initialEligibleParcels: any[];
}

export function AdminContainerDetailClient({
  initialContainer,
  initialEligibleParcels,
}: ContainerDetailProps) {
  const [container, setContainer] = useState(initialContainer);
  const [eligibleParcels, setEligibleParcels] = useState(initialEligibleParcels);
  const [searchAvailable, setSearchAvailable] = useState("");
  const [searchAssigned, setSearchAssigned] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Lock/Seal modal
  const [lockModalOpen, setLockModalOpen] = useState(false);
  const [sealNumber, setSealNumber] = useState(container.sealNumber || "");

  const refreshContainerData = async () => {
    try {
      const res = await fetch(`/api/containers/${container.id}`);
      if (res.ok) {
        const data = await res.json();
        setContainer(data.container);
        setEligibleParcels(data.eligibleParcels);
      }
    } catch {
      // ignore
    }
  };

  const handleAssignParcel = async (parcelId: string) => {
    setIsUpdating(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch(`/api/containers/${container.id}/parcels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ parcelIds: [parcelId] }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Impossible d'ajouter le colis.");
      }

      await refreshContainerData();
      setSuccessMsg("Colis assigné au conteneur avec succès !");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur lors de l'affectation");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRemoveParcel = async (parcelId: string) => {
    if (!confirm("Retirer ce colis du conteneur ?")) return;
    setIsUpdating(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch(
        `/api/containers/${container.id}/parcels?parcelId=${parcelId}`,
        { method: "DELETE" }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Impossible de retirer le colis.");
      }

      await refreshContainerData();
      setSuccessMsg("Colis retiré du conteneur.");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur lors du retrait");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleLock = async (shouldLock: boolean) => {
    setIsUpdating(true);
    setErrorMsg("");

    try {
      const res = await fetch(`/api/containers/${container.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isLocked: shouldLock,
          sealNumber: shouldLock ? sealNumber : null,
          status: shouldLock ? "SEALED" : "LOADING",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la mise à jour");
      }

      await refreshContainerData();
      setLockModalOpen(false);
      setSuccessMsg(
        shouldLock
          ? "Conteneur scellé et verrouillé pour l'expédition !"
          : "Conteneur déverrouillé."
      );
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur lors du verrouillage");
    } finally {
      setIsUpdating(false);
    }
  };

  // 3D Visualizer formatted parcel list
  const visualizerParcels = (container.parcels || []).map((cp: any) => ({
    id: cp.parcel.id,
    reference: cp.parcel.reference,
    name: cp.parcel.name || cp.parcel.title || cp.parcel.reference,
    volumeM3: Number(cp.parcel.actualVolumeM3 ?? cp.parcel.volumeM3 ?? cp.parcel.declaredVolumeM3 ?? 0),
    weightKg: Number(cp.parcel.actualWeightKg ?? cp.parcel.weightKg ?? cp.parcel.declaredWeightKg ?? 0),
  }));

  const filteredAssigned = (container.parcels || []).filter((cp: any) => {
    const term = searchAssigned.toLowerCase();
    const parcelLabel = (cp.parcel.name || cp.parcel.title || "").toLowerCase();
    return (
      cp.parcel.reference.toLowerCase().includes(term) ||
      parcelLabel.includes(term) ||
      cp.parcel.clientProfile?.user?.lastName?.toLowerCase().includes(term)
    );
  });

  const filteredAvailable = eligibleParcels.filter((p: any) => {
    const term = searchAvailable.toLowerCase();
    const parcelLabel = (p.name || p.title || "").toLowerCase();
    return (
      p.reference.toLowerCase().includes(term) ||
      parcelLabel.includes(term) ||
      p.clientProfile?.user?.lastName?.toLowerCase().includes(term)
    );
  });

  const metrics = container.metrics || {};

  return (
    <div className="space-y-6">
      {/* Top Navigation & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/admin/conteneurs" />}
            className="text-xs h-9"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Retour
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-mono">
                {container.containerNumber}
              </h1>
              {container.isLocked ? (
                <Badge className="bg-rose-100 text-rose-800 border-rose-200 gap-1 text-xs">
                  <Lock className="w-3 h-3" /> Verrouillé & Plombé
                </Badge>
              ) : (
                <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 gap-1 text-xs">
                  <Unlock className="w-3 h-3" /> En chargement
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {container.departurePort || "Port du Havre"} ➔ {container.arrivalPort || "Port de Toamasina"} • Type :{" "}
              {CONTAINER_TYPE_META[container.type as keyof typeof CONTAINER_TYPE_META]?.label || container.type}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            render={<a href={`/api/documents/container-manifest/${container.id}?download=1`} target="_blank" rel="noreferrer" />}
            className="text-xs gap-1.5 h-9"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-600" />
            Manifeste PDF
          </Button>

          {container.isLocked ? (
            <Button
              variant="outline"
              onClick={() => handleToggleLock(false)}
              disabled={isUpdating}
              className="text-xs gap-1.5 h-9 text-rose-600 border-rose-200 hover:bg-rose-50"
            >
              <Unlock className="w-4 h-4" />
              Déverrouiller
            </Button>
          ) : (
            <Button
              onClick={() => setLockModalOpen(true)}
              disabled={isUpdating}
              className="text-xs gap-1.5 h-9 bg-slate-900 hover:bg-slate-800 text-white"
            >
              <Lock className="w-4 h-4" />
              Verrouiller & Plomber
            </Button>
          )}
        </div>
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 text-rose-700 text-xs border border-rose-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-700 text-xs border border-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* 3D INTERACTIVE VIEWER */}
      <div className="w-full">
        <ContainerViewer3D
          containerNumber={container.containerNumber}
          containerType={container.type}
          metrics={metrics}
          parcels={visualizerParcels}
        />
      </div>

      {/* MAIN TWO-COLUMN SPLIT: ASSIGNED PARCELS vs ELIGIBLE PARCELS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Assigned parcels */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Box className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Colis dans le conteneur ({filteredAssigned.length})
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Groupés et prêts pour la traversée maritime
                  </p>
                </div>
              </div>

              <span className="font-mono font-bold text-xs text-blue-600">
                {formatVolume(container.usedVolumeM3)}
              </span>
            </div>

            <div className="mt-3 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                placeholder="Filtrer les colis chargés..."
                value={searchAssigned}
                onChange={(e) => setSearchAssigned(e.target.value)}
                className="pl-9 text-xs h-8"
              />
            </div>

            <div className="mt-4 overflow-y-auto max-h-[380px] divide-y divide-slate-100 pr-1">
              {filteredAssigned.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Aucun colis affecté à ce conteneur.
                </div>
              ) : (
                filteredAssigned.map((cp: any) => (
                  <div
                    key={cp.id}
                    className="py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50/60 rounded-lg px-2 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/colis/${cp.parcel.id}`}
                          className="font-mono font-bold text-blue-600 hover:underline text-xs"
                        >
                          {cp.parcel.reference}
                        </Link>
                        <span className="text-xs text-slate-800 font-medium truncate max-w-[160px]">
                          {cp.parcel.name || cp.parcel.title}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Client : {cp.parcel.clientProfile?.user?.lastName} •{" "}
                        <span className="font-semibold text-slate-700">
                          {formatWeight(cp.parcel.actualWeightKg ?? cp.parcel.weightKg ?? cp.parcel.declaredWeightKg)}
                        </span>{" "}
                        •{" "}
                        <span className="font-mono text-slate-700">
                          {formatVolume(cp.parcel.actualVolumeM3 ?? cp.parcel.volumeM3 ?? cp.parcel.declaredVolumeM3)}
                        </span>
                      </div>
                    </div>

                    {!container.isLocked && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={isUpdating}
                        onClick={() => handleRemoveParcel(cp.parcel.id)}
                        className="h-8 w-8 p-0 text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                        title="Retirer du conteneur"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right: Available / Eligible Parcels */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    Colis disponibles à quai ({filteredAvailable.length})
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    En entrepôt ou validés, en attente d'embarquement
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-3 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <Input
                placeholder="Rechercher par référence, expéditeur..."
                value={searchAvailable}
                onChange={(e) => setSearchAvailable(e.target.value)}
                className="pl-9 text-xs h-8"
              />
            </div>

            <div className="mt-4 overflow-y-auto max-h-[380px] divide-y divide-slate-100 pr-1">
              {filteredAvailable.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400">
                  Aucun autre colis éligible en attente dans les entrepôts.
                </div>
              ) : (
                filteredAvailable.map((parcel: any) => (
                  <div
                    key={parcel.id}
                    className="py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50/60 rounded-lg px-2 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/colis/${parcel.id}`}
                          className="font-mono font-bold text-blue-600 hover:underline text-xs"
                        >
                          {parcel.reference}
                        </Link>
                        <span className="text-xs text-slate-800 font-medium truncate max-w-[160px]">
                          {parcel.name || parcel.title}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Client : {parcel.clientProfile?.user?.lastName} •{" "}
                        <span className="font-semibold text-slate-700">
                          {formatWeight(parcel.actualWeightKg ?? parcel.weightKg ?? parcel.declaredWeightKg)}
                        </span>{" "}
                        •{" "}
                        <span className="font-mono text-slate-700">
                          {formatVolume(parcel.actualVolumeM3 ?? parcel.volumeM3 ?? parcel.declaredVolumeM3)}
                        </span>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      disabled={isUpdating || container.isLocked}
                      onClick={() => handleAssignParcel(parcel.id)}
                      className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Empoter
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* LOCK / SEAL MODAL */}
      {lockModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                Verrouiller & Plomber le conteneur
              </h3>
              <button
                onClick={() => setLockModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 mt-3 leading-relaxed">
              Le verrouillage scelle le conteneur pour le départ maritime. Plus aucun colis ne pourra
              être ajouté ou retiré sans l'intervention d'un administrateur.
            </p>

            <div className="mt-4">
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Numéro officiel du plomb douanier (Seal Number) *
              </label>
              <Input
                value={sealNumber}
                onChange={(e) => setSealNumber(e.target.value.toUpperCase())}
                placeholder="Ex : SEAL-MG-2026-9812"
                required
                className="font-mono uppercase text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 mt-5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLockModalOpen(false)}
                className="text-xs"
              >
                Annuler
              </Button>
              <Button
                size="sm"
                onClick={() => handleToggleLock(true)}
                disabled={isUpdating || !sealNumber.trim()}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs gap-1.5"
              >
                <Lock className="w-3.5 h-3.5" />
                Confirmer le scellement
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
